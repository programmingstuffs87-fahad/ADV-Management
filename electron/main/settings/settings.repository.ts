import { db } from '../db/index';
import { settings, auditLogs } from '../db/schema';
import { eq } from 'drizzle-orm';
import crypto from 'node:crypto';

export const settingsRepository = {
  getSettings: () => {
    const allSettings = db.select().from(settings).all();
    return allSettings.filter(s => !s.key.endsWith('_api_key') && !s.key.endsWith('secret'));
  },

  updateSetting: (key: string, value: string, category: string, userId: string) => {
    // Upsert equivalent since primary key is 'key'
    const existing = db.select().from(settings).where(eq(settings.key, key)).get();
    if (existing) {
      db.update(settings).set({
        value,
        category,
        updatedAt: new Date().toISOString(),
        updatedBy: userId
      }).where(eq(settings.key, key)).run();
    } else {
      db.insert(settings).values({
        key,
        category,
        value,
        updatedAt: new Date().toISOString(),
        updatedBy: userId
      }).run();
    }
    settingsRepository.logAudit(userId, 'setting_updated', 'setting', key, { category });
  },

  updateSettings: (settingsArray: Array<{key: string, value: string, category: string}>, userId: string) => {
    db.transaction((tx) => {
      for (const item of settingsArray) {
        const existing = tx.select().from(settings).where(eq(settings.key, item.key)).get();
        if (existing) {
          tx.update(settings).set({
            value: item.value,
            category: item.category,
            updatedAt: new Date().toISOString(),
            updatedBy: userId
          }).where(eq(settings.key, item.key)).run();
        } else {
          tx.insert(settings).values({
            key: item.key,
            category: item.category,
            value: item.value,
            updatedAt: new Date().toISOString(),
            updatedBy: userId
          }).run();
        }
        settingsRepository.logAudit(userId, 'setting_updated', 'setting', item.key, { category: item.category });
      }
    });
  },

  logAudit: (userId: string, action: string, entityType: string, entityId: string, metadata?: any) => {
    try {
      db.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action,
        entityType,
        entityId,
        timestamp: new Date().toISOString(),
        metadata: metadata ? JSON.stringify(metadata) : null,
      }).run();
    } catch (err) {
      console.error('Audit log failed:', err);
    }
  }
};
