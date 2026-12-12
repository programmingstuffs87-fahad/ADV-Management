import { teamRepository } from './team.repository';
import { authService } from '../auth/service';
import bcrypt from 'bcryptjs';
import { db } from '../db/index';
import { users, roles } from '../db/schema';
import { eq, and, ne } from 'drizzle-orm';

export const teamService = {
  listUsers: (filter?: any, search?: string, page?: number, pageSize?: number) => {
    authService.requireAuth('team.view');
    return teamRepository.listUsers(filter, search, page, pageSize);
  },

  getUser: (id: string) => {
    authService.requireAuth('team.view');
    const user = teamRepository.getUser(id);
    if (!user) throw new Error('User not found');
    return user;
  },

  createUser: async (data: any) => {
    authService.requireAuth('team.manage');
    
    // Hash password
    if (data.password) {
      data.passwordHash = await bcrypt.hash(data.password, 10);
      delete data.password;
    }
    
    return teamRepository.createUser(data);
  },

  updateUser: (id: string, data: any) => {
    authService.requireAuth('team.manage');
    
    // Do not allow password update here
    const updateData = { ...data };
    delete updateData.passwordHash;
    delete updateData.password;
    
    teamRepository.updateUser(id, updateData);
    return true;
  },

  changePassword: async (userId: string, newPassword: string) => {
    authService.requireAuth('team.manage'); // admin changing another's password
    
    const passwordHash = await bcrypt.hash(newPassword, 10);
    teamRepository.updateUser(userId, { passwordHash });
    return true;
  },

  updateStatus: (userId: string, status: string) => {
    authService.requireAuth('team.manage');
    
    if (status === 'suspended' || status === 'inactive') {
      const userToUpdate = teamRepository.getUser(userId);
      if (!userToUpdate) throw new Error('User not found');
      
      if (userToUpdate.roleId) {
        const role = db.select().from(roles).where(eq(roles.id, userToUpdate.roleId)).get();
        if (role && (role.name.toLowerCase() === 'admin' || role.name.toLowerCase() === 'administrator')) {
          // Count other active admins
          const activeAdminsCount = db.select().from(users)
            .where(and(
              eq(users.roleId, role.id), 
              eq(users.status, 'active'),
              ne(users.id, userId)
            )).all().length;
          
          if (activeAdminsCount === 0) {
            throw new Error('Cannot disable the last active administrator');
          }
        }
      }
      authService.revokeUserSession(userId);
    }
    
    teamRepository.updateUser(userId, { status });
    return true;
  },

  getUserWorkload: (userId: string) => {
    authService.requireAuth('team.view');
    return teamRepository.getUserWorkload(userId);
  }
};
