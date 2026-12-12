import { db } from '../db/index';
import { messageTemplates } from '../db/schema';
import { eq, like, or } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { settingsRepository } from '../settings/settings.repository';

export const templateService = {
  async listTemplates(params?: { search?: string; category?: string; isActive?: boolean }) {
    let query = db.select().from(messageTemplates);
    
    // Applying some filters
    const conditions = [];
    if (params?.category) {
      conditions.push(eq(messageTemplates.category, params.category));
    }
    if (params?.isActive !== undefined) {
      conditions.push(eq(messageTemplates.isActive, params.isActive));
    }
    
    // search across name or body
    // Just pulling all for now and filtering in memory if search is complex, or let's use like
    
    const results = await query;
    return results.filter(t => {
      if (params?.search) {
        const s = params.search.toLowerCase();
        if (!t.name.toLowerCase().includes(s) && !t.body.toLowerCase().includes(s)) return false;
      }
      if (params?.category && t.category !== params.category) return false;
      if (params?.isActive !== undefined && t.isActive !== params.isActive) return false;
      return true;
    });
  },

  async getTemplate(id: string) {
    const result = await db.select().from(messageTemplates).where(eq(messageTemplates.id, id));
    if (!result.length) throw new Error('Template not found');
    return result[0];
  },

  async createTemplate(data: any, userId: string) {
    const newTemplate = {
      id: randomUUID(),
      name: data.name,
      category: data.category,
      body: data.body,
      isActive: data.isActive ?? true,
      language: data.language || 'en',
      createdById: userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await db.insert(messageTemplates).values(newTemplate);
    settingsRepository.logAudit(userId, 'template_created', 'messageTemplate', newTemplate.id, { name: data.name });
    return newTemplate;
  },

  async updateTemplate(id: string, data: any, userId: string) {
    const updates = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await db.update(messageTemplates).set(updates).where(eq(messageTemplates.id, id));
    settingsRepository.logAudit(userId, 'template_updated', 'messageTemplate', id, { updates });
    return this.getTemplate(id);
  },

  async deleteTemplate(id: string, userId: string) {
    await db.delete(messageTemplates).where(eq(messageTemplates.id, id));
    settingsRepository.logAudit(userId, 'template_deleted', 'messageTemplate', id);
    return true;
  }
};
