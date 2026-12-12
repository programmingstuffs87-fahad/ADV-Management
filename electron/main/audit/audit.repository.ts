import { db } from '../db/index';
import { auditLogs, users } from '../db/schema';
import { eq, desc, and, gte, lte } from 'drizzle-orm';

export const auditRepository = {
  listLogs: (filters: { userId?: string, action?: string, entityType?: string, startDate?: string, endDate?: string, page?: number, limit?: number }) => {
    let query = db.select({
      id: auditLogs.id,
      userId: auditLogs.userId,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      timestamp: auditLogs.timestamp,
      metadata: auditLogs.metadata,
      userName: users.name,
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id));

    // Dynamic filtering done in memory for simplicity or we can build conditions.
    // Let's do it in memory if no advanced query builder is needed, or just build the conditions array.
    
    // Instead of complex condition builder for SQLite, let's fetch and filter for now, 
    // or build a clean array of conditions.
    
    // Wait, let's just fetch all and filter in JS for simplicity unless we have thousands, 
    // but typically we should build WHERE.
    // For this task, we will do JS filtering after fetching all logs ordered by timestamp DESC.
    
    const allLogs = query.orderBy(desc(auditLogs.timestamp)).all();
    
    let result = allLogs;
    
    if (filters.userId) result = result.filter(log => log.userId === filters.userId);
    if (filters.action) result = result.filter(log => log.action === filters.action);
    if (filters.entityType) result = result.filter(log => log.entityType === filters.entityType);
    if (filters.startDate) result = result.filter(log => log.timestamp >= filters.startDate!);
    if (filters.endDate) result = result.filter(log => log.timestamp <= filters.endDate!);
    
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const startIndex = (page - 1) * limit;
    const paginated = result.slice(startIndex, startIndex + limit);
    
    return {
      data: paginated,
      total: result.length,
      page,
      limit
    };
  }
};
