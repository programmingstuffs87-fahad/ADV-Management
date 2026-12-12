// @ts-nocheck
import { Router } from 'express';
import { judgeService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const judgesRouter = Router();

judgesRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await judgeService.list(req.query || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

judgesRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await judgeService.get(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

judgesRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = await judgeService.create(req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

judgesRouter.put('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await judgeService.update(req.params.id, req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

judgesRouter.delete('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await judgeService.delete(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));



