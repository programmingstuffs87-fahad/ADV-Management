import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().nullable(),
  taskType: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  assignedUserId: z.string().optional().nullable(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  status: z.enum(['pending', 'todo', 'in_progress', 'in-progress', 'waiting', 'completed', 'cancelled']).default('pending'),
  startDate: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  dueTime: z.string().optional().nullable(),
  estimatedMinutes: z.number().int().min(0).optional().nullable(),
  clientId: z.string().optional().nullable(),
  caseId: z.string().optional().nullable(),
  hearingId: z.string().optional().nullable(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const completeTaskSchema = z.object({
  completionNote: z.string().optional().nullable(),
  actualMinutes: z.number().int().min(0).optional().nullable(),
});

export const changeDeadlineSchema = z.object({
  newDueDate: z.string().optional().nullable(),
  newDueTime: z.string().optional().nullable(),
  reason: z.string().min(1, 'Reason is required for changing deadline'),
});
