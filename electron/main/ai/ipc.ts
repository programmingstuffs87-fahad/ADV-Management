import { ipcMain } from 'electron';
import { aiService } from './ai.service';
import { authService } from '../auth/service';
import { db } from '../db';
import { settings } from '../db/schema';
import { eq } from 'drizzle-orm';
import { encryptSecret } from '../utils/crypto';
import { settingsRepository } from '../settings/settings.repository';

export function registerAiIPC() {
  ipcMain.handle('ai:chat', async (_event, conversationId: string | null, message: string, contextData: any) => {
    const userId = authService.requireAuth();
    const session = authService.getSession();
    const permissions = session?.permissions || [];
    return aiService.chat(conversationId, message, contextData, userId, permissions);
  });

  ipcMain.handle('ai:getConversations', async () => {
    const userId = authService.requireAuth();
    return aiService.getConversations(userId);
  });

  ipcMain.handle('ai:getMessages', async (_event, conversationId: string) => {
    const userId = authService.requireAuth();
    return aiService.getMessages(conversationId, userId);
  });

  ipcMain.handle('ai:renameConversation', async (_event, conversationId: string, title: string) => {
    const userId = authService.requireAuth();
    return aiService.renameConversation(conversationId, title, userId);
  });

  ipcMain.handle('ai:deleteConversation', async (_event, conversationId: string) => {
    const userId = authService.requireAuth();
    return aiService.deleteConversation(conversationId, userId);
  });

  ipcMain.handle('ai:testConnection', async () => {
    authService.requireAuth();
    return aiService.testConnection();
  });

  ipcMain.handle('ai:getStatus', async () => {
    authService.requireAuth();
    return aiService.getStatus();
  });

  ipcMain.handle('ai:isConfigured', async () => {
    authService.requireAuth();
    const status = await aiService.getStatus();
    return status.configured;
  });

  ipcMain.handle('ai:saveSettings', async (_event, key: string) => {
    const userId = authService.requireAuth('settings.edit');
    const encryptedKey = encryptSecret(key.trim());
    
    const existing = db.select().from(settings).where(eq(settings.key, 'ai_deepseek_api_key')).all();
    if (existing && existing.length > 0) {
      await db.update(settings)
        .set({ value: encryptedKey, updatedAt: new Date().toISOString(), updatedBy: userId })
        .where(eq(settings.key, 'ai_deepseek_api_key'));
    } else {
      await db.insert(settings).values({
        key: 'ai_deepseek_api_key',
        value: encryptedKey,
        category: 'ai',
        updatedAt: new Date().toISOString(),
        updatedBy: userId
      });
    }
    settingsRepository.logAudit(userId, 'setting_updated', 'setting', 'ai_deepseek_api_key', { category: 'ai' });
    return true;
  });
}
