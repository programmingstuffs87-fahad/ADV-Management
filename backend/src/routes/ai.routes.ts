import { Router, Request, Response } from 'express';
import { aiService, authService } from '../services/index.js';
import { db } from '../database/index.js';
import { settings } from '../../../electron/main/db/schema.js';
import { eq } from 'drizzle-orm';
import { asyncHandler } from './helper.js';
import { encryptSecret } from '../../../electron/main/utils/crypto.js';
import { settingsRepository } from '../../../electron/main/settings/settings.repository.js';

export const aiRouter = Router();

// Chat completion
aiRouter.post('/chat', asyncHandler(async (req: Request, res: Response) => {
  const userId = authService.requireAuth();
  const session = authService.getSession();
  const permissions = session?.permissions || [];
  
  const { conversationId, message, contextData } = req.body;
  if (!message || typeof message !== 'string') {
    res.status(400).json({ success: false, error: 'Message is required and must be a string.' });
    return;
  }

  const data = await aiService.chat(
    conversationId || null,
    message,
    contextData,
    userId,
    permissions
  );

  res.json({ success: true, data });
}));

// List user's conversations
aiRouter.get('/conversations', asyncHandler(async (req: Request, res: Response) => {
  const userId = authService.requireAuth();
  const data = await aiService.getConversations(userId);
  res.json({ success: true, data });
}));

// Get messages for a specific conversation
aiRouter.get('/conversations/:id/messages', asyncHandler(async (req: Request, res: Response) => {
  const userId = authService.requireAuth();
  const data = await aiService.getMessages(req.params.id, userId);
  res.json({ success: true, data });
}));

// Rename conversation
aiRouter.patch('/conversations/:id', asyncHandler(async (req: Request, res: Response) => {
  const userId = authService.requireAuth();
  const { title } = req.body;
  await aiService.renameConversation(req.params.id, title, userId);
  res.json({ success: true, data: true });
}));

aiRouter.put('/conversations/:id', asyncHandler(async (req: Request, res: Response) => {
  const userId = authService.requireAuth();
  const { title } = req.body;
  await aiService.renameConversation(req.params.id, title, userId);
  res.json({ success: true, data: true });
}));

// Delete conversation
aiRouter.delete('/conversations/:id', asyncHandler(async (req: Request, res: Response) => {
  const userId = authService.requireAuth();
  await aiService.deleteConversation(req.params.id, userId);
  res.json({ success: true, data: true });
}));

// Test connection to OpenAI API
aiRouter.post('/test-connection', asyncHandler(async (req: Request, res: Response) => {
  authService.requireAuth();
  const result = await aiService.testConnection();
  res.json({ success: result.success, data: result });
}));

// AI Status overview
aiRouter.get('/status', asyncHandler(async (req: Request, res: Response) => {
  authService.requireAuth();
  const status = await aiService.getStatus();
  res.json({ success: true, data: status });
}));

// Save OpenAI API key
aiRouter.post('/settings', asyncHandler(async (req: Request, res: Response) => {
  const userId = authService.requireAuth('settings.edit');
  const { key } = req.body;
  
  if (!key || typeof key !== 'string' || key.trim().length === 0) {
    res.status(400).json({ success: false, error: 'Valid API key string is required.' });
    return;
  }

  const encryptedKey = encryptSecret(key.trim());
  const existing = db.select().from(settings).where(eq(settings.key, 'ai_openai_api_key')).all();
  
  if (existing && existing.length > 0) {
    await db.update(settings)
      .set({ value: encryptedKey, updatedAt: new Date().toISOString(), updatedBy: userId })
      .where(eq(settings.key, 'ai_openai_api_key'));
  } else {
    await db.insert(settings).values({
      key: 'ai_openai_api_key',
      value: encryptedKey,
      category: 'ai',
      updatedAt: new Date().toISOString(),
      updatedBy: userId
    });
  }

  settingsRepository.logAudit(userId, 'setting_updated', 'setting', 'ai_openai_api_key', { category: 'ai' });
  res.json({ success: true, data: true });
}));

// Check if OpenAI API key is configured
aiRouter.get('/configured', asyncHandler(async (req: Request, res: Response) => {
  authService.requireAuth();
  const existing = db.select().from(settings).where(eq(settings.key, 'ai_openai_api_key')).all();
  const isConfigured = !!(existing && existing.length > 0 && existing[0].value && existing[0].value.trim() !== '');
  res.json({ success: true, data: isConfigured });
}));
