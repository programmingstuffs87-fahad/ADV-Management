import { eq, like, or, and, sql, desc, asc, count, sum } from 'drizzle-orm';
import crypto from 'node:crypto';
import { clients, clientNotes, cases, hearings, tasks, documents, invoices, payments, expenses, activities, auditLogs, users } from '../db/schema';
import { db } from '../db/index';

export const clientRepository = {
  async list({ search, filter, sort, limit = 500, offset = 0 }: { search?: string; filter?: string; sort?: string; limit?: number; offset?: number }) {
    let query = db.select().from(clients).$dynamic();
    
    const conditions = [];
    
    if (filter) {
      if (filter === 'active' || filter === 'inactive' || filter === 'archived') {
        conditions.push(eq(clients.status, filter as any));
      } else if (filter === 'individual' || filter === 'corporate') {
        conditions.push(eq(clients.type, filter as any));
      }
    }
    
    if (search) {
      const s = `%${search}%`;
      conditions.push(or(
        like(clients.name, s),
        like(clients.phone, s),
        like(clients.whatsapp, s),
        like(clients.cnic, s),
        like(clients.email, s),
        like(clients.clientNumber, s),
        like(clients.address, s)
      ));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    if (sort === 'newest') {
      query = query.orderBy(desc(clients.createdAt));
    } else if (sort === 'oldest') {
      query = query.orderBy(asc(clients.createdAt));
    } else {
      query = query.orderBy(asc(clients.name));
    }
    
    const data = query.limit(Number(limit) || 50).offset(Number(offset) || 0).all();
    
    let totalQuery: any = db.select({ value: count() }).from(clients);
    if (conditions.length > 0) {
      totalQuery = totalQuery.where(and(...conditions));
    }
    const total = totalQuery.get()?.value || 0;
    
    return { data, total, page: Math.floor(offset / limit) + 1, pageSize: limit, totalPages: Math.ceil(total / limit) };
  },
  
  async getById(id: string) {
    return db.select().from(clients).where(eq(clients.id, id)).get();
  },
  
  async getLatestClientNumber(): Promise<string | null> {
    const res = db.select({ clientNumber: clients.clientNumber })
      .from(clients)
      .where(sql`${clients.clientNumber} IS NOT NULL`)
      .orderBy(desc(clients.clientNumber))
      .limit(1)
      .get();
    return res?.clientNumber || null;
  },
  
  async create(data: any, userId: string): Promise<string> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    db.insert(clients).values({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    }).run();
    
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      userId,
      action: 'create',
      entityType: 'client',
      entityId: id,
      timestamp: now,
    }).run();
    
    return id;
  },
  
  async update(id: string, data: any, userId: string) {
    const now = new Date().toISOString();
    
    db.update(clients).set({
      ...data,
      updatedAt: now,
    }).where(eq(clients.id, id)).run();
    
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      userId,
      action: 'update',
      entityType: 'client',
      entityId: id,
      timestamp: now,
    }).run();
  },
  
  async archive(id: string, userId: string) {
    const now = new Date().toISOString();
    db.update(clients).set({ status: 'archived', updatedAt: now }).where(eq(clients.id, id)).run();
    
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      userId,
      action: 'archive',
      entityType: 'client',
      entityId: id,
      timestamp: now,
    }).run();
  },
  
  async restore(id: string, userId: string) {
    const now = new Date().toISOString();
    db.update(clients).set({ status: 'active', updatedAt: now }).where(eq(clients.id, id)).run();
    
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      userId,
      action: 'restore',
      entityType: 'client',
      entityId: id,
      timestamp: now,
    }).run();
  },
  
  async getStats() {
    const total = db.select({ value: count() }).from(clients).get()?.value || 0;
    const active = db.select({ value: count() }).from(clients).where(eq(clients.status, 'active')).get()?.value || 0;
    const corporate = db.select({ value: count() }).from(clients).where(eq(clients.type, 'corporate')).get()?.value || 0;
    const archived = db.select({ value: count() }).from(clients).where(eq(clients.status, 'archived')).get()?.value || 0;
    
    const invoiceSum = db.select({ value: sum(invoices.amount) }).from(invoices).get()?.value || 0;
    const paymentSum = db.select({ value: sum(payments.amount) }).from(payments).get()?.value || 0;
    
    const totalPaid = (paymentSum as number) / 100;
    const totalOutstanding = (invoiceSum as number) - totalPaid;
    
    return { total, active, corporate, archived, totalOutstanding };
  },
  
  async getClientComputedStats(clientId: string) {
    const allCases = db.select({ status: cases.status }).from(cases).where(eq(cases.clientId, clientId)).all();
    const totalCases = allCases.length;
    const activeCases = allCases.filter(c => c.status === 'active' || c.status === 'pending').length;
    const closedCases = allCases.filter(c => c.status === 'closed' || c.status === 'won').length;
    
    const today = new Date().toISOString().split('T')[0];
    const upcomingHearings = db.select({ id: hearings.id })
      .from(hearings)
      .innerJoin(cases, eq(hearings.caseId, cases.id))
      .where(and(eq(cases.clientId, clientId), sql`${hearings.hearingDate} >= ${today}`))
      .all().length;
      
    const pendingTasks = db.select({ id: tasks.id })
      .from(tasks)
      .where(and(eq(tasks.clientId, clientId), sql`${tasks.status} != 'completed'`))
      .all().length;
      
    const inv = db.select({ total: sql<number>`sum(${invoices.total})` }).from(invoices).where(eq(invoices.clientId, clientId)).get();
    const totalInvoiced = Number(inv?.total || 0);
    
    const pay = db.select({ total: sql<number>`sum(${payments.amount})` }).from(payments).where(eq(payments.clientId, clientId)).get();
    const totalPaid = Number(pay?.total || 0);
    
    const outstandingBalance = totalInvoiced - totalPaid;
    
    return { totalCases, activeCases, closedCases, upcomingHearings, pendingTasks, totalInvoiced, totalPaid, outstandingBalance };
  },
  
  async checkDuplicates(data: { cnic?: string; phone?: string; email?: string; whatsapp?: string; name?: string; excludeId?: string }) {
    const duplicates: { field: string; matchingClientId: string; matchingClientName: string }[] = [];
    const check = (field: string, value: string | undefined) => {
      if (!value) return;
      const conditions = [eq((clients as any)[field], value)];
      if (data.excludeId) conditions.push(sql`${clients.id} != ${data.excludeId}`);
      const matches = db.select({ id: clients.id, name: clients.name }).from(clients).where(and(...conditions)).all();
      for (const match of matches) {
        duplicates.push({ field, matchingClientId: match.id, matchingClientName: match.name });
      }
    };
    check('cnic', data.cnic);
    check('phone', data.phone);
    check('email', data.email);
    check('whatsapp', data.whatsapp);
    check('name', data.name);
    return duplicates;
  },
  
  async getTimeline(clientId: string) {
    const acts = db.select({
      id: activities.id,
      type: sql<string>`'activity'`,
      title: activities.title,
      description: activities.description,
      date: activities.activityDate,
    }).from(activities).where(eq(activities.clientId, clientId)).all();
    
    const audits = db.select({
      id: auditLogs.id,
      type: sql<string>`'audit'`,
      title: auditLogs.action,
      description: auditLogs.metadata,
      date: auditLogs.timestamp,
    }).from(auditLogs).where(and(eq(auditLogs.entityType, 'client'), eq(auditLogs.entityId, clientId))).all();
    
    const combined = [...acts, ...audits].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return combined.slice(0, 50);
  },
  
  async listNotes(clientId: string) {
    return db.select({
      id: clientNotes.id,
      clientId: clientNotes.clientId,
      authorId: clientNotes.authorId,
      content: clientNotes.content,
      createdAt: clientNotes.createdAt,
      updatedAt: clientNotes.updatedAt,
      authorName: users.name,
    })
    .from(clientNotes)
    .leftJoin(users, eq(clientNotes.authorId, users.id))
    .where(eq(clientNotes.clientId, clientId))
    .orderBy(desc(clientNotes.createdAt))
    .all();
  },
  
  async addNote(clientId: string, content: string, authorId: string) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.insert(clientNotes).values({
      id,
      clientId,
      authorId,
      content,
      createdAt: now,
      updatedAt: now,
    }).run();
    return id;
  },
  
  async updateNote(noteId: string, content: string, authorId: string) {
    const now = new Date().toISOString();
    db.update(clientNotes).set({
      content,
      updatedAt: now,
    }).where(and(eq(clientNotes.id, noteId), eq(clientNotes.authorId, authorId))).run();
  },
  
  async deleteNote(noteId: string, userId: string) {
    db.delete(clientNotes).where(eq(clientNotes.id, noteId)).run();
  }
};
