import { Router } from 'express';
import { notificationService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const notificationsRouter = Router();

notificationsRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await notificationService.listForCurrentUser();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

notificationsRouter.get('/unread', asyncHandler(async (req: any, res: any) => {
  const data = await notificationService.listUnreadForCurrentUser();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

notificationsRouter.post('/:id/read', asyncHandler(async (req: any, res: any) => {
  await notificationService.markRead(req.params.id);
  res.json({ success: true });
}));

notificationsRouter.post('/read-all', asyncHandler(async (req: any, res: any) => {
  await notificationService.markAllRead();
  res.json({ success: true });
}));


