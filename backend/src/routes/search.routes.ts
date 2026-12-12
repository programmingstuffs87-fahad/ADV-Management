import { Router } from 'express';
import { searchService, authService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const searchRouter = Router();

searchRouter.get('/', asyncHandler(async (req: any, res: any) => {
  authService.requireAuth();
  const query = (req.query.q || req.query.query || '') as string;
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
  const data = await searchService.globalSearch(query, limit);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

searchRouter.post('/', asyncHandler(async (req: any, res: any) => {
  authService.requireAuth();
  const { query, q, limit = 10 } = req.body;
  const data = await searchService.globalSearch(query || q || '', limit);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


