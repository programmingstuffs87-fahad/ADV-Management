import { Router } from 'express';
import { authService } from '../services/index.js';
import { asyncHandler } from './helper.js';

import rateLimit from 'express-rate-limit';

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, error: 'Too many login attempts, please try again later' }
});

authRouter.get('/check-setup', asyncHandler(async (req: any, res: any) => {
  const result = await authService.checkSetupRequired();
  res.json({ success: true, data: result });
}));

authRouter.post('/setup-first-admin', asyncHandler(async (req: any, res: any) => {
  const user = await authService.setupFirstAdmin(req.body);
  res.json({ success: true, data: user });
}));

authRouter.post('/login', loginLimiter, asyncHandler(async (req: any, res: any) => {
  const session = await authService.login(req.body);
  res.json({ success: true, data: session });
}));

authRouter.post('/logout', asyncHandler(async (req: any, res: any) => {
  const token = req.body?.token || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.substring(7).trim() : undefined);
  await authService.logout(token);
  res.json({ success: true, data: true });
}));

authRouter.post('/lock', asyncHandler(async (req: any, res: any) => {
  authService.lock();
  res.json({ success: true, data: true });
}));

authRouter.post('/unlock', asyncHandler(async (req: any, res: any) => {
  const session = await authService.unlock(req.body);
  res.json({ success: true, data: session });
}));

authRouter.post('/change-password', asyncHandler(async (req: any, res: any) => {
  await authService.changePassword(req.body);
  res.json({ success: true, data: true });
}));

authRouter.post('/profile', asyncHandler(async (req: any, res: any) => {
  const updated = await authService.updateProfile(req.body);
  res.json({ success: true, data: updated });
}));

authRouter.get('/session', asyncHandler(async (req: any, res: any) => {
  const session = authService.getSession();
  res.json({ success: true, data: session });
}));

authRouter.get('/users', asyncHandler(async (req: any, res: any) => {
  const users = await authService.listUsers();
  res.json({ success: true, data: users });
}));


