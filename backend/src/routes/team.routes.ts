import { Router } from 'express';
import { teamService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const teamRouter = Router();

teamRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const { search, ...filter } = req.query;
  const data = await teamService.listUsers(filter, search as string | undefined);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

teamRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await teamService.getUser(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

teamRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = await teamService.createUser(req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

teamRouter.put('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await teamService.updateUser(req.params.id, req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

teamRouter.post('/:id/change-password', asyncHandler(async (req: any, res: any) => {
  const data = await teamService.changePassword(req.params.id, req.body.newPassword);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

teamRouter.post('/:id/status', asyncHandler(async (req: any, res: any) => {
  const data = await teamService.updateStatus(req.params.id, req.body.status);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

teamRouter.get('/:id/workload', asyncHandler(async (req: any, res: any) => {
  const data = await teamService.getUserWorkload(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


