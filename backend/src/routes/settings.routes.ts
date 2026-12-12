import { Router } from 'express';
import { settingsService, authService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const settingsRouter = Router();

settingsRouter.get('/', asyncHandler(async (req: any, res: any) => {
  authService.requireAuth('settings.view');
  const data = await settingsService.getSettings();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

settingsRouter.post('/', asyncHandler(async (req: any, res: any) => {
  authService.requireAuth('settings.edit');
  const { key, value, category } = req.body;
  const data = await settingsService.updateSetting(key, value, category);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

settingsRouter.post('/batch', asyncHandler(async (req: any, res: any) => {
  authService.requireAuth('settings.edit');
  const { settings } = req.body;
  const data = await settingsService.updateSettings(settings || []);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


