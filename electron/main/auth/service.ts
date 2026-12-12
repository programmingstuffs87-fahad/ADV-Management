import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { db } from '../db/index';
import { users, roles, auditLogs, permissions, rolePermissions } from '../db/schema';
import { eq, and } from 'drizzle-orm';

export interface Session {
  token: string;
  userId: string;
  username: string;
  name: string;
  roleId: string;
  roleName: string;
  permissions: string[];
  isLocked: boolean;
  createdAt: number;
  lastActivity: number;
  user?: {
    id: string;
    name: string;
    username: string;
    email: string;
    phone: string;
    jobTitle: string;
    department: string;
    role: string;
    status: string;
  };
}

export const authStorage = new AsyncLocalStorage<{ token?: string; session?: Session | null }>();

const activeSessions = new Map<string, Session>();
let currentSession: Session | null = null;

// Brute-force rate limiting: 5 failed attempts within 5 minutes = 60s lockout
interface FailedLogin {
  count: number;
  firstAttempt: number;
  lockedUntil: number;
}
const loginFailures = new Map<string, FailedLogin>();

function logAudit(userId: string | null, action: string, entityType: string, entityId: string, metadata?: any) {
  try {
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      userId,
      action,
      entityType,
      entityId,
      timestamp: new Date().toISOString(),
      metadata: metadata ? JSON.stringify(metadata) : null,
    }).run();
  } catch (err) {
    console.error('Audit log failed:', err);
  }
}

function isDevAuthBypass(): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  return process.env.DEV_AUTH_BYPASS === 'true';
}

function ensureDevUser() {
  if (!isDevAuthBypass()) return;
  
  const devUserId = '00000000-0000-0000-0000-000000000000';
  const devRoleId = '00000000-0000-0000-0000-000000000001';

  const existingRole = db.select().from(roles).where(eq(roles.id, devRoleId)).get();
  if (!existingRole) {
    db.insert(roles).values({
      id: devRoleId,
      name: 'Administrator',
      description: 'Development Full Access Role',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).run();
  }

  const existingUser = db.select().from(users).where(eq(users.id, devUserId)).get();
  if (!existingUser) {
    db.insert(users).values({
      id: devUserId,
      name: 'Development User',
      username: 'devadmin',
      passwordHash: '$2a$10$wK1F5NqfF5n65kE6WlZ0A.V5E8aO6XhN2n71g7E6dFhQxRj1lFf2e', // bcrypt hash
      roleId: devRoleId,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).run();
  }

  if (!currentSession) {
    const devToken = 'dev-token-session';
    currentSession = {
      token: devToken,
      userId: devUserId,
      username: 'devadmin',
      name: 'Development User',
      roleId: devRoleId,
      roleName: 'Administrator',
      permissions: ['*'],
      isLocked: false,
      createdAt: Date.now(),
      lastActivity: Date.now(),
      user: {
        id: devUserId,
        name: 'Development User',
        username: 'devadmin',
        email: 'dev@lexpro.local',
        phone: '',
        jobTitle: 'Developer',
        department: 'Engineering',
        role: 'Administrator',
        status: 'active'
      }
    };
    activeSessions.set(devToken, currentSession);
  }
}

export const authService = {
  // Check if first-run setup is required
  async checkSetupRequired() {
    if (isDevAuthBypass()) {
      // In dev bypass mode, only return false if dev user exists
      const userCount = db.select({ count: users.id }).from(users).all().length;
      return userCount === 0;
    }
    const userCount = db.select({ count: users.id }).from(users).all().length;
    return userCount === 0;
  },

  // First time setup
  async setupFirstAdmin({ name, username, password }: any) {
    const isRequired = await this.checkSetupRequired();
    if (!isRequired) {
      const err: any = new Error('Setup already completed. Initial administrator exists.');
      err.status = 400;
      throw err;
    }

    if (!username || !password || typeof password !== 'string') {
      const err: any = new Error('Username and password are required.');
      err.status = 400;
      throw err;
    }

    if (password.length < 8) {
      const err: any = new Error('Password must be at least 8 characters.');
      err.status = 400;
      throw err;
    }

    const adminRoleId = crypto.randomUUID();
    const adminUserId = crypto.randomUUID();
    const hash = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();

    db.transaction((tx) => {
      // Create Administrator role
      tx.insert(roles).values({
        id: adminRoleId,
        name: 'Administrator',
        description: 'Full system access',
        createdAt: now,
        updatedAt: now,
      }).run();

      // Create admin user
      tx.insert(users).values({
        id: adminUserId,
        name: name || 'Administrator',
        username: username.trim(),
        passwordHash: hash,
        roleId: adminRoleId,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      }).run();
    });

    logAudit(adminUserId, 'setup_admin', 'user', adminUserId, { username });
    return this.login({ username: username.trim(), password });
  },

  async login({ username, password }: any) {
    if (isDevAuthBypass() && !username) {
      ensureDevUser();
      return this.getCurrentSession();
    }

    if (!username || typeof username !== 'string') {
      const err: any = new Error('Username is required.');
      err.status = 400;
      throw err;
    }

    const cleanUsername = username.trim().toLowerCase();

    // Check brute force lockout
    const failureRecord = loginFailures.get(cleanUsername);
    if (failureRecord && failureRecord.lockedUntil > Date.now()) {
      const waitSec = Math.ceil((failureRecord.lockedUntil - Date.now()) / 1000);
      const err: any = new Error(`Account temporarily locked due to repeated failed attempts. Please retry in ${waitSec} seconds.`);
      err.status = 429;
      throw err;
    }

    const user = db.select().from(users).where(eq(users.username, cleanUsername)).get() 
      || db.select().from(users).where(eq(users.username, username.trim())).get();
    
    if (!user) {
      // Record failed attempt
      this.recordLoginFailure(cleanUsername);
      logAudit(null, 'failed_login', 'system', username, { reason: 'user_not_found' });
      const err: any = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    if (user.status !== 'active') {
      logAudit(user.id, 'failed_login', 'user', user.id, { reason: 'account_disabled', status: user.status });
      const err: any = new Error('Account disabled or suspended');
      err.status = 403;
      throw err;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      this.recordLoginFailure(cleanUsername, user.id);
      logAudit(user.id, 'failed_login', 'user', user.id, { reason: 'invalid_password' });
      const err: any = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    // Login successful: reset failed attempts
    loginFailures.delete(cleanUsername);

    const role = user.roleId ? db.select().from(roles).where(eq(roles.id, user.roleId)).get() : null;
    let perms = role?.name.toLowerCase() === 'administrator' || role?.name.toLowerCase() === 'admin' ? ['*'] : [];
    if (!perms.includes('*') && user.roleId) {
      const rolePerms = db.select({ key: permissions.key })
        .from(rolePermissions)
        .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(eq(rolePermissions.roleId, user.roleId))
        .all();
      perms = rolePerms.map(p => p.key);
    }

    // Generate secure token
    const token = crypto.randomUUID();
    const session: Session = {
      token,
      userId: user.id,
      username: user.username,
      name: user.name,
      roleId: user.roleId || '',
      roleName: role?.name || 'User',
      permissions: perms,
      isLocked: false,
      createdAt: Date.now(),
      lastActivity: Date.now(),
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email || '',
        phone: user.phone || '',
        jobTitle: user.jobTitle || '',
        department: user.department || '',
        role: role?.name || 'User',
        status: user.status
      }
    };

    activeSessions.set(token, session);
    currentSession = session;

    logAudit(user.id, 'login', 'user', user.id, { tokenCreated: true });
    return this.formatSessionResponse(session);
  },

  recordLoginFailure(username: string, userId?: string) {
    const now = Date.now();
    const record = loginFailures.get(username) || { count: 0, firstAttempt: now, lockedUntil: 0 };
    
    // Reset if previous attempts were > 5 minutes ago
    if (now - record.firstAttempt > 300000) {
      record.count = 1;
      record.firstAttempt = now;
      record.lockedUntil = 0;
    } else {
      record.count += 1;
    }

    if (record.count >= 5) {
      record.lockedUntil = now + 60000; // 60 second lockout
      if (userId) {
        logAudit(userId, 'brute_force_lockout', 'user', userId, { attempts: record.count });
      }
    }

    loginFailures.set(username, record);
  },

  getSessionByToken(token: string): Session | null {
    if (!token) return null;
    const session = activeSessions.get(token);
    if (!session) return null;

    // Check expiration (24 hours of inactivity)
    const maxAge = 24 * 60 * 60 * 1000;
    if (Date.now() - session.lastActivity > maxAge) {
      activeSessions.delete(token);
      return null;
    }

    return session;
  },

  getEffectiveSession(): Session | null {
    const store = authStorage.getStore();
    if (store?.token) {
      const s = this.getSessionByToken(store.token);
      return s;
    }
    if (store?.session) {
      return store.session;
    }
    if (isDevAuthBypass() && !currentSession) {
      ensureDevUser();
    }
    return currentSession;
  },

  formatSessionResponse(session: Session | null) {
    if (!session) return null;
    return {
      userId: session.userId,
      roleId: session.roleId,
      roleName: session.roleName,
      permissions: session.permissions,
      isLocked: session.isLocked,
      token: session.token,
      user: session.user || {
        id: session.userId,
        name: session.name,
        username: session.username,
        email: '',
        phone: '',
        jobTitle: '',
        department: '',
        role: session.roleName,
        status: 'active'
      }
    };
  },

  async logout(token?: string) {
    const store = authStorage.getStore();
    const activeToken = token || store?.token || currentSession?.token;

    if (activeToken && activeSessions.has(activeToken)) {
      const s = activeSessions.get(activeToken);
      if (s) logAudit(s.userId, 'logout', 'user', s.userId);
      activeSessions.delete(activeToken);
    }

    if (currentSession && (!activeToken || currentSession.token === activeToken)) {
      logAudit(currentSession.userId, 'logout', 'user', currentSession.userId);
      currentSession = null;
    }

    return true;
  },

  revokeUserSession(userId: string) {
    this.revokeAllUserSessions(userId);
  },

  revokeAllUserSessions(userId: string) {
    for (const [t, s] of activeSessions.entries()) {
      if (s.userId === userId) {
        activeSessions.delete(t);
      }
    }
    if (currentSession && currentSession.userId === userId) {
      currentSession = null;
    }
    logAudit(userId, 'revoke_all_sessions', 'user', userId);
  },

  async lock() {
    const session = this.getEffectiveSession();
    if (session) {
      session.isLocked = true;
      logAudit(session.userId, 'lock', 'user', session.userId);
    }
    return true;
  },

  async unlock({ password }: any) {
    if (isDevAuthBypass() && !password) {
      ensureDevUser();
      const s = this.getEffectiveSession();
      if (s) s.isLocked = false;
      return this.formatSessionResponse(s);
    }

    const session = this.getEffectiveSession();
    if (!session) {
      const err: any = new Error('No active session to unlock');
      err.status = 401;
      throw err;
    }
    
    const user = db.select().from(users).where(eq(users.id, session.userId)).get();
    if (!user) {
      const err: any = new Error('User not found');
      err.status = 401;
      throw err;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      logAudit(user.id, 'failed_unlock', 'user', user.id);
      const err: any = new Error('Invalid password');
      err.status = 401;
      throw err;
    }

    session.isLocked = false;
    logAudit(user.id, 'unlock', 'user', user.id);
    return this.formatSessionResponse(session);
  },

  async changePassword({ currentPassword, oldPassword, newPassword }: any) {
    const session = this.getEffectiveSession();
    if (!session) {
      const err: any = new Error('Unauthorized');
      err.status = 401;
      throw err;
    }
    
    const passwordToCheck = currentPassword || oldPassword;
    if (!passwordToCheck) {
      const err: any = new Error('Current password is required.');
      err.status = 400;
      throw err;
    }

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
      const err: any = new Error('New password must be at least 8 characters long.');
      err.status = 400;
      throw err;
    }

    const user = db.select().from(users).where(eq(users.id, session.userId)).get();
    if (!user) {
      const err: any = new Error('User not found');
      err.status = 401;
      throw err;
    }

    const isValid = await bcrypt.compare(passwordToCheck, user.passwordHash);
    if (!isValid) {
      logAudit(user.id, 'failed_password_change', 'user', user.id, { reason: 'wrong_current_password' });
      const err: any = new Error('Current password incorrect');
      err.status = 401;
      throw err;
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    db.update(users).set({ passwordHash: newHash, updatedAt: new Date().toISOString() })
      .where(eq(users.id, user.id)).run();

    logAudit(user.id, 'password_change', 'user', user.id);
    return true;
  },

  getCurrentSession() {
    const session = this.getEffectiveSession();
    return this.formatSessionResponse(session);
  },

  getSession() {
    return this.getCurrentSession();
  },

  listUsers() {
    this.requireAuth();
    return db.select({
      id: users.id,
      name: users.name,
      username: users.username,
      email: users.email,
      roleId: users.roleId,
      status: users.status,
    }).from(users).all();
  },

  requireAuth(requiredPermission?: string): string {
    const session = this.getEffectiveSession();

    if (!session) {
      const err: any = new Error('Unauthorized');
      err.status = 401;
      throw err;
    }
    
    if (session.isLocked) {
      const err: any = new Error('Session locked');
      err.status = 423;
      throw err;
    }
    
    // Always check DB for current status and latest roles/permissions
    const user = db.select().from(users).where(eq(users.id, session.userId)).get();
    if (!user || user.status === 'suspended' || user.status === 'inactive') {
      this.revokeAllUserSessions(session.userId);
      const err: any = new Error('Unauthorized: Account suspended or deactivated');
      err.status = 401;
      throw err;
    }

    const role = user.roleId ? db.select().from(roles).where(eq(roles.id, user.roleId)).get() : null;
    let userPerms = role?.name.toLowerCase() === 'administrator' || role?.name.toLowerCase() === 'admin' ? ['*'] : [];
    if (!userPerms.includes('*') && user.roleId) {
      const perms = db.select({ key: permissions.key })
        .from(rolePermissions)
        .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(eq(rolePermissions.roleId, user.roleId))
        .all();
      userPerms = perms.map(p => p.key);
    }
    
    // Refresh session permissions and role dynamically
    session.permissions = userPerms;
    session.roleId = user.roleId || '';
    session.roleName = role?.name || 'User';
    session.lastActivity = Date.now();

    if (requiredPermission && !userPerms.includes('*')) {
      if (!userPerms.includes(requiredPermission)) {
        logAudit(session.userId, 'permission_denied', 'system', requiredPermission);
        const err: any = new Error(`Forbidden: Missing required permission '${requiredPermission}'`);
        err.status = 403;
        throw err;
      }
    }

    return session.userId;
  },

  async updateProfile(data: any) {
    const session = this.getEffectiveSession();
    if (!session) {
      const err: any = new Error('Unauthorized');
      err.status = 401;
      throw err;
    }

    const user = db.select().from(users).where(eq(users.id, session.userId)).get();
    if (!user) {
      const err: any = new Error('User not found');
      err.status = 401;
      throw err;
    }

    // STRICT WHITELIST: Users can NEVER elevate their role or change their account status via profile!
    const allowedFields = ['name', 'phone', 'email', 'jobTitle', 'department', 'specialization', 'barNumber'];
    const updateData: any = { updatedAt: new Date().toISOString() };
    
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    db.update(users).set(updateData).where(eq(users.id, user.id)).run();
    logAudit(user.id, 'update_profile', 'user', user.id, { updatedFields: Object.keys(updateData) });
    
    // Update cached user in session
    if (session.user) {
      Object.assign(session.user, updateData);
    }

    return true;
  },

  canDeleteOrSuspendUser(targetUserId: string): boolean {
    const targetUser = db.select().from(users).where(eq(users.id, targetUserId)).get();
    if (!targetUser) return false;

    const targetRole = targetUser.roleId ? db.select().from(roles).where(eq(roles.id, targetUser.roleId)).get() : null;
    const isAdmin = targetRole?.name.toLowerCase() === 'administrator' || targetRole?.name.toLowerCase() === 'admin';

    if (isAdmin) {
      // Count total active administrators
      const allUsers = db.select({ id: users.id, roleId: users.roleId, status: users.status }).from(users).where(eq(users.status, 'active')).all();
      let activeAdminCount = 0;
      for (const u of allUsers) {
        if (u.roleId) {
          const r = db.select().from(roles).where(eq(roles.id, u.roleId)).get();
          if (r?.name.toLowerCase() === 'administrator' || r?.name.toLowerCase() === 'admin') {
            activeAdminCount++;
          }
        }
      }
      // If only 1 administrator remains, block suspension/deletion
      if (activeAdminCount <= 1) {
        return false;
      }
    }
    return true;
  }
};
