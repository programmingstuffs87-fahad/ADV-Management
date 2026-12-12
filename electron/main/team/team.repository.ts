import { db } from '../db/index';
import { users, cases, tasks, hearings, roles } from '../db/schema';
import { eq, or, and, like, desc, sql, ne, gte } from 'drizzle-orm';
import crypto from 'node:crypto';

export const teamRepository = {
  listUsers: (filter?: any, search?: string, page: number = 1, pageSize: number = 10) => {
    let query = db.select().from(users);
    
    // For simplicity, let's fetch all and then do basic filtering
    let result = query.all();
    
    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(u => 
        (u.name && u.name.toLowerCase().includes(lowerSearch)) ||
        (u.username && u.username.toLowerCase().includes(lowerSearch)) ||
        (u.email && u.email.toLowerCase().includes(lowerSearch))
      );
    }
    
    if (filter?.status) {
      result = result.filter(u => u.status === filter.status);
    }
    if (filter?.roleId) {
      result = result.filter(u => u.roleId === filter.roleId);
    }
    
    const total = result.length;
    const totalPages = Math.ceil(total / pageSize);
    const offset = (page - 1) * pageSize;
    const data = result.slice(offset, offset + pageSize);
    
    const allRoles = db.select().from(roles).all();
    const roleMap: Record<string, string> = {};
    for (const r of allRoles) roleMap[r.id] = r.name;
    const enrichedData = data.map(u => ({ ...u, role: (u.roleId ? roleMap[u.roleId] : '') || '' }));

    return {
      data: enrichedData,
      total,
      page,
      pageSize,
      totalPages
    };
  },

  getUser: (id: string) => {
    return db.select().from(users).where(eq(users.id, id)).get();
  },

  createUser: (data: any) => {
    const id = crypto.randomUUID();
    db.insert(users).values({
      id,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).run();
    return id;
  },

  updateUser: (id: string, data: any) => {
    db.update(users).set({
      ...data,
      updatedAt: new Date().toISOString(),
    }).where(eq(users.id, id)).run();
  },

  getUserWorkload: (userId: string) => {
    const assignedCases = db.select({ count: sql<number>`count(*)` })
      .from(cases)
      .where(eq(cases.leadAdvocateId, userId))
      .get()?.count || 0;
      
    const openTasks = db.select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(and(eq(tasks.assignedUserId, userId), ne(tasks.status, 'completed')))
      .get()?.count || 0;
      
    const today = new Date().toISOString().split('T')[0];
    const upcomingHearings = db.select({ count: sql<number>`count(*)` })
      .from(hearings)
      .where(and(eq(hearings.responsibleAdvocateId, userId), gte(hearings.hearingDate, today)))
      .get()?.count || 0;
    
    return {
      assignedCases,
      openTasks,
      upcomingHearings
    };
  }
};
