// @ts-nocheck
import { Router } from 'express';
import { hearingService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const hearingsRouter = Router();

hearingsRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.list(req.query || {});
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.get('/stats', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.getStats();
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.post('/check-conflicts', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.checkConflicts(req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.get(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.create(req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.put('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.update(req.params.id, req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.delete('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.delete(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.post('/:id/complete', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.complete(req.params.id, req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.post('/:id/adjourn', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.adjourn(req.params.id, req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

hearingsRouter.post('/:id/reschedule', asyncHandler(async (req: any, res: any) => {
  const data = await hearingService.reschedule(req.params.id, req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));



