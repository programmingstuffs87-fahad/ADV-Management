import { Router } from 'express';
import { taskService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const tasksRouter = Router();

tasksRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.list(req.query || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

tasksRouter.get('/stats', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.getStats();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

tasksRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.getById(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

tasksRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.create(req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

tasksRouter.put('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.update(req.params.id, req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

tasksRouter.post('/:id/complete', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.complete(req.params.id, req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

tasksRouter.post('/:id/cancel', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.cancel(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

tasksRouter.post('/:id/reopen', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.reopen(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

tasksRouter.post('/:id/deadline', asyncHandler(async (req: any, res: any) => {
  const data = await taskService.changeDeadline(req.params.id, req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


