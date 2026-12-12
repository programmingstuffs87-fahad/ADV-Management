import { Router } from 'express';
import { timelineService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const timelineRouter = Router();

timelineRouter.get('/case/:caseId', asyncHandler(async (req: any, res: any) => {
  const data = await timelineService.getCaseTimeline(req.params.caseId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

timelineRouter.get('/client/:clientId', asyncHandler(async (req: any, res: any) => {
  const data = await timelineService.getClientTimeline(req.params.clientId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


