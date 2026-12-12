import { taskRepository } from './task.repository';
import { createTaskSchema, updateTaskSchema, completeTaskSchema, changeDeadlineSchema } from './task.validation';
import { authService } from '../auth/service';
import { db } from '../db';
import { cases, clients, users } from '../db/schema';
import { eq } from 'drizzle-orm';
import { notificationRepository } from '../notifications/notification.repository';

export const taskService = {
  async list(filter: any) {
    authService.requireAuth('tasks.view');
    return taskRepository.list(filter);
  },

  async getById(id: string) {
    authService.requireAuth('tasks.view');
    const task = await taskRepository.getById(id);
    if (!task) throw new Error('Task not found');
    return task;
  },

  async create(data: any) {
    const userId = authService.requireAuth('tasks.create');
    const validatedData = createTaskSchema.parse(data);
    
    if (validatedData.caseId) {
      const caseRecord = db.select().from(cases).where(eq(cases.id, validatedData.caseId)).get();
      if (!caseRecord) {
        throw new Error('Invalid case ID');
      }
      if (!validatedData.clientId && caseRecord.clientId) {
        validatedData.clientId = caseRecord.clientId;
      }
    } else if (validatedData.clientId) {
      const clientRecord = db.select().from(clients).where(eq(clients.id, validatedData.clientId)).get();
      if (!clientRecord) {
        throw new Error('Invalid client ID');
      }
    }

    if (validatedData.assignedUserId) {
      const userRecord = db.select().from(users).where(eq(users.id, validatedData.assignedUserId)).get();
      if (!userRecord) {
        throw new Error('Invalid user ID');
      }
    }

    const created = await taskRepository.create(validatedData, userId);
    
    if (created.assignedUserId && true) {
      await notificationRepository.create({
        userId: created.assignedUserId,
        type: 'task',
        title: 'Task Assigned',
        message: `You have been assigned a new task: ${created.title}`,
        linkPage: 'tasks',
        linkId: created.id
      });
    }
    
    return created;
  },

  async update(id: string, data: any) {
    const userId = authService.requireAuth('tasks.update');
    const validatedData = updateTaskSchema.parse(data);
    
    const existing = await taskRepository.getById(id);
    if (!existing) throw new Error('Task not found');

    if (validatedData.caseId) {
        const caseRecord = db.select().from(cases).where(eq(cases.id, validatedData.caseId)).get();
        if (!caseRecord) throw new Error('Invalid case ID');
        if (validatedData.clientId && caseRecord.clientId && caseRecord.clientId !== validatedData.clientId) {
          throw new Error('Cross-client leakage: Case does not belong to the specified client');
        }
    }

    if (validatedData.assignedUserId) {
      const userRecord = db.select().from(users).where(eq(users.id, validatedData.assignedUserId)).get();
      if (!userRecord) throw new Error('Invalid user ID');
    }

    const updated = await taskRepository.update(id, validatedData, userId);
    
    if (validatedData.status === 'completed' && existing.status !== 'completed') {
      const targetUserId = existing.createdById !== userId ? existing.createdById : existing.assignedUserId;
      if (targetUserId && targetUserId !== userId) {
        await notificationRepository.create({
          userId: targetUserId,
          type: 'task',
          title: 'Task Completed',
          message: `Task has been marked as completed: ${existing.title}`,
          linkPage: 'tasks',
          linkId: id
        });
      }
    }

    if (validatedData.assignedUserId && validatedData.assignedUserId !== existing.assignedUserId && validatedData.assignedUserId !== userId) {
      await notificationRepository.create({
        userId: validatedData.assignedUserId,
        type: 'task',
        title: 'Task Assigned',
        message: `You have been assigned a task: ${existing.title}`,
        linkPage: 'tasks',
        linkId: id
      });
    }

    return updated;
  },

  async complete(id: string, data: any) {
    const userId = authService.requireAuth('tasks.update');
    const validatedData = completeTaskSchema.parse(data);
    
    const existing = await taskRepository.getById(id);
    if (!existing) throw new Error('Task not found');

    const completed = await taskRepository.complete(id, validatedData.completionNote || undefined, validatedData.actualMinutes || undefined, userId);
    
    if (existing.status !== 'completed') {
      const targetUserId = existing.createdById !== userId ? existing.createdById : existing.assignedUserId;
      if (targetUserId && targetUserId !== userId) {
        await notificationRepository.create({
          userId: targetUserId,
          type: 'task',
          title: 'Task Completed',
          message: `Task has been marked as completed: ${existing.title}`,
          linkPage: 'tasks',
          linkId: id
        });
      }
    }

    return completed;
  },

  async cancel(id: string) {
    const userId = authService.requireAuth('tasks.update');
    const existing = await taskRepository.getById(id);
    if (!existing) throw new Error('Task not found');

    return taskRepository.cancel(id, userId);
  },

  async reopen(id: string) {
    const userId = authService.requireAuth('tasks.update');
    const existing = await taskRepository.getById(id);
    if (!existing) throw new Error('Task not found');

    return taskRepository.reopen(id, userId);
  },

  async changeDeadline(id: string, data: any) {
    const userId = authService.requireAuth('tasks.update');
    const validatedData = changeDeadlineSchema.parse(data);
    
    const existing = await taskRepository.getById(id);
    if (!existing) throw new Error('Task not found');

    return taskRepository.changeDeadline(id, validatedData.newDueDate || undefined, validatedData.newDueTime || undefined, validatedData.reason, userId);
  },

  async getStats() {
    authService.requireAuth('tasks.view');
    return taskRepository.getStats();
  }
};
