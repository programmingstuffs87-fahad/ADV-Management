import { Router } from 'express';
import { dashboardService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const dashboardRouter = Router();

dashboardRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await dashboardService.getSummary();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

dashboardRouter.get('/summary', asyncHandler(async (req: any, res: any) => {
  const data = await dashboardService.getSummary();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

dashboardRouter.get('/metrics', asyncHandler(async (req: any, res: any) => {
  const data = await dashboardService.getMetrics();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


