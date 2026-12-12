import { eq, desc, and } from 'drizzle-orm';
import { db } from '../db';
import { notifications } from '../db/schema';
import crypto from 'node:crypto';

export const notificationRepository = {
  async list(userId: string) {
    const rows = db.select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.dismissed, false)
        )
      )
      .orderBy(desc(notifications.createdAt))
      .all();
      
    return rows.map(r => ({
      id: r.id,
      type: r.type,
      title: r.title,
      message: r.message,
      time: r.createdAt,
      read: r.readStatus,
      linkPage: r.linkPage || undefined,
      linkId: r.linkId || undefined,
      severity: r.severity
    }));
  },

  async listUnread(userId: string) {
    const rows = db.select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.readStatus, false),
          eq(notifications.dismissed, false)
        )
      )
      .orderBy(desc(notifications.createdAt))
      .all();
      
    return rows.map(r => ({
      id: r.id,
      type: r.type,
      title: r.title,
      message: r.message,
      time: r.createdAt,
      read: r.readStatus,
      linkPage: r.linkPage || undefined,
      linkId: r.linkId || undefined,
      severity: r.severity
    }));
  },

  async create(data: { 
    userId: string; 
    type: string; 
    title: string; 
    message: string; 
    linkPage?: string; 
    linkId?: string;
    severity?: 'low' | 'medium' | 'high';
    deduplicationKey?: string;
  }) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    if (data.deduplicationKey) {
      const existing = db.select().from(notifications).where(
        eq(notifications.deduplicationKey, data.deduplicationKey)
      ).all();
      
      if (existing.length > 0) return existing[0].id;
    } else {
      const existing = db.select().from(notifications).where(
        and(
          eq(notifications.userId, data.userId),
          eq(notifications.title, data.title),
          eq(notifications.message, data.message)
        )
      ).all();
      
      const today = now.split('T')[0];
      const isDuplicate = existing.some(e => e.createdAt.startsWith(today));
      
      if (isDuplicate) return null;
    }
    
    db.insert(notifications).values({
      id,
      userId: data.userId,
      type: data.type as any,
      title: data.title,
      message: data.message,
      linkPage: data.linkPage,
      linkId: data.linkId,
      readStatus: false,
      dismissed: false,
      severity: data.severity || 'medium',
      deduplicationKey: data.deduplicationKey,
      createdAt: now
    }).run();
    
    return id;
  },

  async markRead(id: string, userId: string) {
    db.update(notifications)
      .set({ readStatus: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
      .run();
  },

  async markAllRead(userId: string) {
    db.update(notifications)
      .set({ readStatus: true })
      .where(eq(notifications.userId, userId))
      .run();
  },
  
  async dismiss(id: string, userId: string) {
    db.update(notifications)
      .set({ dismissed: true, readStatus: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
      .run();
  }
};
