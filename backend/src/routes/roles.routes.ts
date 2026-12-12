import { Router } from 'express';
import { rolesService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const rolesRouter = Router();

rolesRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await rolesService.listRoles();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

rolesRouter.get('/permissions', asyncHandler(async (req: any, res: any) => {
  const data = await rolesService.listAvailablePermissions();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

rolesRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await rolesService.getRole(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

rolesRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const { permissionIds, ...roleData } = req.body;
  const data = await rolesService.createRole(roleData, permissionIds || []);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

rolesRouter.put('/:id', asyncHandler(async (req: any, res: any) => {
  const { permissionIds, ...roleData } = req.body;
  const data = await rolesService.updateRole(req.params.id, roleData, permissionIds);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

rolesRouter.delete('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await rolesService.deleteRole(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


