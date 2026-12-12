import { db } from '../db';
import { aiConversations, aiMessages } from '../db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export class AiRepository {
  async getConversations(userId: string) {
    return db.select()
      .from(aiConversations)
      .where(and(eq(aiConversations.userId, userId), eq(aiConversations.status, 'active')))
      .orderBy(desc(aiConversations.updatedAt))
      .all();
  }

  async getConversation(id: string, userId?: string) {
    const conditions = [eq(aiConversations.id, id)];
    if (userId) {
      conditions.push(eq(aiConversations.userId, userId));
    }
    const convs = db.select()
      .from(aiConversations)
      .where(and(...conditions))
      .all();
    return convs[0] || null;
  }

  async createConversation(data: {
    title: string;
    userId: string;
    clientId?: string | null;
    caseId?: string | null;
    contextType: string;
    provider: string;
    model: string;
  }) {
    const id = randomUUID();
    const now = new Date().toISOString();
    
    await db.insert(aiConversations).values({
      id,
      title: data.title,
      userId: data.userId,
      clientId: data.clientId || null,
      caseId: data.caseId || null,
      contextType: data.contextType,
      provider: data.provider,
      model: data.model,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
    
    return this.getConversation(id);
  }

  async updateConversationTitle(id: string, title: string, userId: string): Promise<boolean> {
    const conv = await this.getConversation(id, userId);
    if (!conv) return false;

    const now = new Date().toISOString();
    await db.update(aiConversations)
      .set({ title, updatedAt: now })
      .where(eq(aiConversations.id, id));
    return true;
  }

  async deleteConversation(id: string, userId: string): Promise<boolean> {
    const conv = await this.getConversation(id, userId);
    if (!conv) return false;

    // Delete messages
    await db.delete(aiMessages).where(eq(aiMessages.conversationId, id));
    // Delete conversation
    await db.delete(aiConversations).where(eq(aiConversations.id, id));
    return true;
  }

  async updateConversationTime(id: string) {
    const now = new Date().toISOString();
    await db.update(aiConversations)
      .set({ updatedAt: now })
      .where(eq(aiConversations.id, id));
  }

  async getMessages(conversationId: string) {
    return db.select()
      .from(aiMessages)
      .where(eq(aiMessages.conversationId, conversationId))
      .orderBy(aiMessages.createdAt)
      .all();
  }

  async addMessage(data: {
    conversationId: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    sourceReferences?: any;
    usageTokens?: number;
  }) {
    const id = randomUUID();
    const now = new Date().toISOString();
    
    await db.insert(aiMessages).values({
      id,
      conversationId: data.conversationId,
      role: data.role,
      content: data.content,
      sourceReferences: data.sourceReferences ? JSON.stringify(data.sourceReferences) : null,
      usageTokens: data.usageTokens || null,
      createdAt: now,
    });
    
    await this.updateConversationTime(data.conversationId);
    
    return id;
  }
}
