import { Router } from 'express';
import { auditService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const auditRouter = Router();

auditRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await auditService.listLogs(req.query || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

auditRouter.post('/list', asyncHandler(async (req: any, res: any) => {
  const data = await auditService.listLogs(req.body || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


