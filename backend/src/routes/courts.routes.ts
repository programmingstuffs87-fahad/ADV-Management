// @ts-nocheck
import { Router } from 'express';
import { courtService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const courtsRouter = Router();

courtsRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await courtService.list(req.query || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

courtsRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await courtService.get(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

courtsRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = await courtService.create(req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

courtsRouter.put('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await courtService.update(req.params.id, req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

courtsRouter.delete('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await courtService.delete(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));



