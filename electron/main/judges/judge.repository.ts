import { db } from '../db/index';
import { judges } from '../db/schema';
import { eq, like } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export const judgeRepository = {
  list(params: any = {}) {
    let query = db.select().from(judges);
    if (params.search) {
      query = query.where(like(judges.name, `%${params.search}%`)) as any;
    }
    return query.all();
  },

  get(id: string) {
    return db.select().from(judges).where(eq(judges.id, id)).get();
  },

  create(data: any) {
    const id = randomUUID();
    const now = new Date().toISOString();
    const record = {
      ...data,
      id,
      active: data.active ?? true,
      createdAt: now,
      updatedAt: now,
    };
    db.insert(judges).values(record).run();
    return this.get(id);
  },

  update(id: string, data: any) {
    const now = new Date().toISOString();
    db.update(judges)
      .set({ ...data, updatedAt: now })
      .where(eq(judges.id, id))
      .run();
    return this.get(id);
  },

  delete(id: string) {
    db.delete(judges).where(eq(judges.id, id)).run();
    return { success: true };
  }
};
