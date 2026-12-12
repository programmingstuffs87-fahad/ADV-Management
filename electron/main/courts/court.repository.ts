import { db } from '../db/index';
import { courts } from '../db/schema';
import { eq, like, or, and } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export const courtRepository = {
  list(params: any = {}) {
    let query = db.select().from(courts);
    if (params.search) {
      query = query.where(like(courts.name, `%${params.search}%`)) as any;
    }
    return query.all();
  },

  get(id: string) {
    return db.select().from(courts).where(eq(courts.id, id)).get();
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
    db.insert(courts).values(record).run();
    return this.get(id);
  },

  update(id: string, data: any) {
    const now = new Date().toISOString();
    db.update(courts)
      .set({ ...data, updatedAt: now })
      .where(eq(courts.id, id))
      .run();
    return this.get(id);
  },

  delete(id: string) {
    db.delete(courts).where(eq(courts.id, id)).run();
    return { success: true };
  }
};
