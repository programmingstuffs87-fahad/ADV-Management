import { eq, desc, asc, like, or, and, sql, gte, lte, lt, ne } from 'drizzle-orm';
import { db } from '../db';
import { tasks, cases, clients, users, auditLogs, activities, taskDeadlineHistory } from '../db/schema';
import crypto from 'node:crypto';

export const taskRepository = {
  async getById(id: string): Promise<any> {
    const result = db
      .select({
        task: tasks,
        case: cases,
        client: clients,
        assignee: users
      })
      .from(tasks)
      .leftJoin(cases, eq(tasks.caseId, cases.id))
      .leftJoin(clients, eq(tasks.clientId, clients.id))
      .leftJoin(users, eq(tasks.assignedUserId, users.id))
      .where(eq(tasks.id, id))
      .get();
      
    if (!result) return null;
    return this.mapToDto(result);
  },

  async create(data: any, userId: string): Promise<any> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.insert(tasks).values({
        id,
        ...data,
        createdById: userId,
        createdAt: now,
        updatedAt: now
      }).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'create',
        entityType: 'task',
        entityId: id,
        timestamp: now,
      }).run();

      tx.insert(activities).values({
        id: crypto.randomUUID(),
        type: 'task',
        title: `Task created: ${data.title}`,
        userId,
        clientId: data.clientId || null,
        caseId: data.caseId || null,
        activityDate: now,
        createdAt: now
      }).run();
    });
    
    return this.getById(id);
  },

  async update(id: string, data: any, userId: string): Promise<any> {
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.update(tasks).set({ ...data, updatedAt: now }).where(eq(tasks.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'update',
        entityType: 'task',
        entityId: id,
        timestamp: now,
      }).run();
    });

    return this.getById(id);
  },

  async complete(id: string, completionNote: string | undefined, actualMinutes: number | undefined, userId: string): Promise<any> {
    const now = new Date().toISOString();
    const task = await this.getById(id);

    db.transaction((tx) => {
      tx.update(tasks).set({ 
        status: 'completed', 
        completedAt: now,
        completionNote,
        actualMinutes,
        updatedAt: now 
      }).where(eq(tasks.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'complete',
        entityType: 'task',
        entityId: id,
        timestamp: now,
      }).run();

      tx.insert(activities).values({
        id: crypto.randomUUID(),
        type: 'task',
        title: `Task completed: ${task.title}`,
        userId,
        clientId: task.clientId || null,
        caseId: task.caseId || null,
        activityDate: now,
        createdAt: now
      }).run();
    });

    return this.getById(id);
  },

  async cancel(id: string, userId: string): Promise<any> {
    const now = new Date().toISOString();
    const task = await this.getById(id);

    db.transaction((tx) => {
      tx.update(tasks).set({ 
        status: 'cancelled', 
        updatedAt: now 
      }).where(eq(tasks.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'cancel',
        entityType: 'task',
        entityId: id,
        timestamp: now,
      }).run();

      tx.insert(activities).values({
        id: crypto.randomUUID(),
        type: 'task',
        title: `Task cancelled: ${task.title}`,
        userId,
        clientId: task.clientId || null,
        caseId: task.caseId || null,
        activityDate: now,
        createdAt: now
      }).run();
    });

    return this.getById(id);
  },

  async reopen(id: string, userId: string): Promise<any> {
    const now = new Date().toISOString();
    const task = await this.getById(id);

    db.transaction((tx) => {
      tx.update(tasks).set({ 
        status: 'pending', 
        completedAt: null,
        updatedAt: now 
      }).where(eq(tasks.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'reopen',
        entityType: 'task',
        entityId: id,
        timestamp: now,
      }).run();

      tx.insert(activities).values({
        id: crypto.randomUUID(),
        type: 'task',
        title: `Task reopened: ${task.title}`,
        userId,
        clientId: task.clientId || null,
        caseId: task.caseId || null,
        activityDate: now,
        createdAt: now
      }).run();
    });

    return this.getById(id);
  },

  async changeDeadline(id: string, newDate: string | undefined, newTime: string | undefined, reason: string, userId: string): Promise<any> {
    const now = new Date().toISOString();
    const task = await this.getById(id);

    db.transaction((tx) => {
      tx.insert(taskDeadlineHistory).values({
        id: crypto.randomUUID(),
        taskId: id,
        oldDueDate: task.dueDate || null,
        oldDueTime: task.dueTime || null,
        newDueDate: newDate || null,
        newDueTime: newTime || null,
        reason,
        userId,
        createdAt: now
      }).run();

      tx.update(tasks).set({
        dueDate: newDate || null,
        dueTime: newTime || null,
        updatedAt: now
      }).where(eq(tasks.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'changeDeadline',
        entityType: 'task',
        entityId: id,
        timestamp: now,
      }).run();

      tx.insert(activities).values({
        id: crypto.randomUUID(),
        type: 'task',
        title: `Task deadline changed: ${task.title}`,
        userId,
        clientId: task.clientId || null,
        caseId: task.caseId || null,
        activityDate: now,
        createdAt: now
      }).run();
    });

    return this.getById(id);
  },

    async list(filter: any = {}): Promise<{ data: any[], total: number, page: number, pageSize: number, totalPages: number }> {
    const conditions = [];

    const d = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const todayStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    if (filter.status) {
      if (filter.status === 'pending') {
        conditions.push(or(eq(tasks.status, 'pending'), eq(tasks.status, 'todo'), eq(tasks.status, 'waiting')));
      } else if (filter.status === 'in_progress') {
        conditions.push(or(eq(tasks.status, 'in_progress'), eq(tasks.status, 'in-progress')));
      } else {
        conditions.push(eq(tasks.status, filter.status));
      }
    }
    
    if (filter.priority) {
      conditions.push(eq(tasks.priority, filter.priority));
    }
    if (filter.caseId) {
      conditions.push(eq(tasks.caseId, filter.caseId));
    }
    if (filter.clientId) {
      conditions.push(eq(tasks.clientId, filter.clientId));
    }
    if (filter.type) {
      conditions.push(eq(tasks.taskType, filter.type));
    }
    if (filter.assigneeId) {
      conditions.push(eq(tasks.assignedUserId, filter.assigneeId));
    }

    if (filter.dateFilter === 'overdue') {
      conditions.push(lt(tasks.dueDate, todayStr));
      conditions.push(ne(tasks.status, 'completed'));
      conditions.push(ne(tasks.status, 'cancelled'));
    } else if (filter.dateFilter === 'dueToday') {
      conditions.push(eq(tasks.dueDate, todayStr));
      conditions.push(ne(tasks.status, 'completed'));
      conditions.push(ne(tasks.status, 'cancelled'));
    } else if (filter.dateFilter === 'upcoming') {
      conditions.push(gte(tasks.dueDate, todayStr));
      conditions.push(ne(tasks.status, 'completed'));
      conditions.push(ne(tasks.status, 'cancelled'));
    }

    if (filter.dateFrom) {
      conditions.push(gte(tasks.dueDate, filter.dateFrom));
    }
    if (filter.dateTo) {
      conditions.push(lte(tasks.dueDate, filter.dateTo));
    }

    if (filter.search) {
      const searchTerm = `%${filter.search}%`;
      conditions.push(
        or(
          like(tasks.title, searchTerm),
          like(tasks.description, searchTerm),
          like(cases.caseNumber, searchTerm),
          like(cases.title, searchTerm),
          like(clients.name, searchTerm)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const limit = filter.limit ? parseInt(filter.limit) : 50;
    const offset = filter.offset ? parseInt(filter.offset) : 0;

    const rows = db
      .select({
        task: tasks,
        case: cases,
        client: clients,
        assignee: users
      })
      .from(tasks)
      .leftJoin(cases, eq(tasks.caseId, cases.id))
      .leftJoin(clients, eq(tasks.clientId, clients.id))
      .leftJoin(users, eq(tasks.assignedUserId, users.id))
      .where(whereClause)
      .orderBy(asc(tasks.dueDate), desc(tasks.priority))
      .limit(Number(limit) || 50)
      .offset(Number(offset) || 0)
      .all();

    const totalResult = db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .leftJoin(cases, eq(tasks.caseId, cases.id))
      .leftJoin(clients, eq(tasks.clientId, clients.id))
      .where(whereClause)
      .get();

    const totalCount = totalResult?.count || 0;
    return {
      data: rows.map(r => this.mapToDto(r)),
      total: totalCount,
      page: Math.floor(offset / limit) + 1,
      pageSize: limit,
      totalPages: Math.ceil(totalCount / limit)
    };
  },

  async getStats() {
    const today = new Date().toISOString().split('T')[0];
    const all = db.select({
      status: tasks.status,
      dueDate: tasks.dueDate,
      priority: tasks.priority
    }).from(tasks).all();

    const stats = {
      total: all.length,
      dueToday: all.filter(t => t.status !== 'completed' && t.status !== 'cancelled' && t.dueDate === today).length,
      overdue: all.filter(t => t.status !== 'completed' && t.status !== 'cancelled' && t.dueDate && t.dueDate < today).length,
      upcoming: all.filter(t => t.status !== 'completed' && t.status !== 'cancelled' && (!t.dueDate || t.dueDate > today)).length,
      inProgress: all.filter(t => ['in_progress', 'in-progress'].includes(t.status)).length,
      completed: all.filter(t => t.status === 'completed').length,
      highPriority: all.filter(t => t.status !== 'completed' && t.status !== 'cancelled' && ['high', 'urgent'].includes(t.priority)).length
    };

    return stats;
  },

  mapToDto(row: any) {
    const today = new Date().toISOString().split('T')[0];
    const isOverdue = row.task.dueDate && row.task.dueDate < today && !['completed', 'cancelled'].includes(row.task.status);
    
    return {
      ...row.task,
      isOverdue,
      caseNumber: row.case?.caseNumber || '',
      clientName: row.client?.name || '',
      assigneeName: row.assignee?.name || 'Unassigned',
    };
  }
};
