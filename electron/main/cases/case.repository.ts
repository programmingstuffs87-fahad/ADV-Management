import { db } from '../db/index';
import { cases, clients, auditLogs, activities, caseNotes, caseParties, users } from '../db/schema';
import { eq, like, or, and, sql, desc } from 'drizzle-orm';
import crypto from 'node:crypto';

export const caseRepository = {
  async list({ search, status, caseType, priority, assignedTo, clientId, limit = 500, offset = 0 }: { search?: string; status?: string; caseType?: string; priority?: string; assignedTo?: string; clientId?: string; limit?: number; offset?: number }) {
    let query = db.select({
      id: cases.id,
      caseNumber: cases.caseNumber,
      title: cases.title,
      clientId: cases.clientId,
      clientName: clients.name,
      caseType: cases.caseType,
      priority: cases.priority,
      court: cases.court,
      judge: cases.judge,
      opposingParty: cases.opposingParty,
      status: cases.status,
      filingDate: cases.filingDate,
      leadAdvocateId: cases.leadAdvocateId,
      createdAt: cases.createdAt,
      updatedAt: cases.updatedAt
    })
    .from(cases)
    .leftJoin(clients, eq(cases.clientId, clients.id))
    .$dynamic();

    let conditions = [];

    if (search) {
      const q = `%${search}%`;
      conditions.push(or(
        like(cases.caseNumber, q),
        like(cases.title, q),
        like(clients.name, q),
        like(cases.court, q),
        like(cases.judge, q),
        like(cases.opposingParty, q)
      ));
    }

    if (status && status !== 'all') {
      conditions.push(eq(cases.status, status as any));
    }
    
    if (caseType && caseType !== 'all') {
      conditions.push(eq(cases.caseType, caseType as any));
    }

    if (priority && priority !== 'all') {
      conditions.push(eq(cases.priority, priority as any));
    }

    if (assignedTo) {
      conditions.push(or(
        eq(cases.leadAdvocateId, assignedTo),
        eq(cases.responsibleStaffId, assignedTo)
      ));
    }
    
    if (clientId) {
      conditions.push(eq(cases.clientId, clientId));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    query = query.orderBy(desc(cases.createdAt));
    const data = query.limit(Number(limit) || 50).offset(Number(offset) || 0).all();
    
    let totalQuery: any = db.select({ value: sql<number>`count(*)`}).from(cases);
    if (conditions.length > 0) {
      if (search) {
        totalQuery = db.select({ value: sql<number>`count(*)`})
                       .from(cases)
                       .leftJoin(clients, eq(cases.clientId, clients.id))
                       .where(and(...conditions));
      } else {
        totalQuery = totalQuery.where(and(...conditions));
      }
    }
    const total = totalQuery.get()?.value || 0;
    
    return { data, total, page: Math.floor(offset / limit) + 1, pageSize: limit, totalPages: Math.ceil(total / limit) };
  },

  async getById(id: string) {
    return db.select({
      id: cases.id,
      caseNumber: cases.caseNumber,
      title: cases.title,
      clientId: cases.clientId,
      clientName: clients.name,
      caseType: cases.caseType,
      caseCategory: cases.caseCategory,
      caseSubCategory: cases.caseSubCategory,
      priority: cases.priority,
      
      court: cases.court,
      courtType: cases.courtType,
      courtLocation: cases.courtLocation,
      courtRoom: cases.courtRoom,
      bench: cases.bench,
      jurisdiction: cases.jurisdiction,
      
      judge: cases.judge,
      opposingParty: cases.opposingParty,
      opposingLawyer: cases.opposingLawyer,
      opposingCounselPhone: cases.opposingCounselPhone,
      opposingCounselEmail: cases.opposingCounselEmail,
      
      filingDate: cases.filingDate,
      registrationDate: cases.registrationDate,
      disposalDate: cases.disposalDate,
      
      status: cases.status,
      statusReason: cases.statusReason,
      
      description: cases.description,
      summary: cases.summary,
      legalIssues: cases.legalIssues,
      reliefSought: cases.reliefSought,
      outcome: cases.outcome,
      outcomeDate: cases.outcomeDate,
      
      leadAdvocateId: cases.leadAdvocateId,
      responsibleStaffId: cases.responsibleStaffId,
      sourceOfCase: cases.sourceOfCase,
      referredBy: cases.referredBy,
      tags: cases.tags,
      notes: cases.notes,
      
      createdAt: cases.createdAt,
      updatedAt: cases.updatedAt
    })
    .from(cases)
    .leftJoin(clients, eq(cases.clientId, clients.id))
    .where(eq(cases.id, id))
    .get();
  },

  async getLatestCaseNumber(year: string): Promise<string | null> {
    const latest = db.select({ caseNumber: cases.caseNumber })
      .from(cases)
      .where(like(cases.caseNumber, `CS-${year}-%`))
      .orderBy(desc(cases.caseNumber))
      .limit(1)
      .get();
    
    return latest?.caseNumber || null;
  },

    async conflictCheck(data: { name?: string; phone?: string; email?: string; organization?: string; cnic?: string }) {
    const results: any[] = [];
    const check = (field: string, value: string | undefined, dbField: any) => {
      if (!value) return;
      const matches = db.select({ id: clients.id, name: clients.name, type: sql<string>`'client'` }).from(clients).where(eq(dbField, value)).all();
      results.push(...matches.map(m => ({ ...m, matchField: field })));
    };
    check('name', data.name, clients.name);
    check('phone', data.phone, clients.phone);
    check('email', data.email, clients.email);
    check('cnic', data.cnic, clients.cnic);
    
    if (data.name) {
      const partyMatches = db.select({ id: caseParties.caseId, name: caseParties.name, type: sql<string>`'party'` }).from(caseParties).where(like(caseParties.name, `%${data.name}%`)).all();
      results.push(...partyMatches.map(m => ({ ...m, matchField: 'name' })));
    }
    return results;
  },
  async checkDuplicates({ caseNumber }: { caseNumber: string }) {
    const exists = db.select({ id: cases.id })
      .from(cases)
      .where(eq(cases.caseNumber, caseNumber))
      .get();
    return !!exists;
  },

  async create(data: any, userId: string) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.insert(cases).values({
        id,
        ...data,
        createdAt: now,
        updatedAt: now,
      }).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'create',
        entityType: 'case',
        entityId: id,
        timestamp: now,
      }).run();

      tx.insert(activities).values({
        id: crypto.randomUUID(),
        type: 'case_created',
        title: 'Case Created',
        description: `Case ${data.caseNumber} was created.`,
        userId,
        clientId: data.clientId,
        caseId: id,
        activityDate: now,
        createdAt: now,
      }).run();
    });

    return id;
  },

  async update(id: string, data: any, userId: string) {
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.update(cases).set({
        ...data,
        updatedAt: now,
      }).where(eq(cases.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'update',
        entityType: 'case',
        entityId: id,
        timestamp: now,
      }).run();
    });
  },

  async changeStatus(id: string, newStatus: string, reason: string | undefined, userId: string) {
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.update(cases).set({
        status: newStatus as any,
        statusReason: reason || null,
        updatedAt: now,
      }).where(eq(cases.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'change_status',
        entityType: 'case',
        entityId: id,
        metadata: JSON.stringify({ newStatus, reason }),
        timestamp: now,
      }).run();

      tx.insert(activities).values({
        id: crypto.randomUUID(),
        type: 'status_changed',
        title: 'Case Status Changed',
        description: `Status changed to ${newStatus}${reason ? ': ' + reason : ''}`,
        userId,
        caseId: id,
        activityDate: now,
        createdAt: now,
      }).run();
    });
  },

  async archive(id: string, userId: string) {
    return this.changeStatus(id, 'archived', 'Manually archived', userId);
  },

  async restore(id: string, userId: string) {
    return this.changeStatus(id, 'active', 'Manually restored', userId);
  },

  async getTimeline(caseId: string) {
    const caseActivities = db.select({
      id: activities.id,
      type: sql<string>`'activity'`,
      title: activities.title,
      description: activities.description,
      timestamp: activities.activityDate,
      userName: users.name
    })
    .from(activities)
    .leftJoin(users, eq(activities.userId, users.id))
    .where(eq(activities.caseId, caseId));

    const caseAuditLogs = db.select({
      id: auditLogs.id,
      type: sql<string>`'audit'`,
      title: sql<string>`'System Audit: ' || ${auditLogs.action}`,
      description: auditLogs.metadata,
      timestamp: auditLogs.timestamp,
      userName: users.name
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .where(and(eq(auditLogs.entityType, 'case'), eq(auditLogs.entityId, caseId)));

    const result = await db.all(sql`${caseActivities} UNION ALL ${caseAuditLogs} ORDER BY timestamp DESC LIMIT 50`);
    return result;
  },

  async getStats() {
    const total = db.select({ count: sql<number>`count(*)` }).from(cases).get()?.count || 0;
    const active = db.select({ count: sql<number>`count(*)` }).from(cases).where(eq(cases.status, 'active')).get()?.count || 0;
    const pending = db.select({ count: sql<number>`count(*)` }).from(cases).where(eq(cases.status, 'pending')).get()?.count || 0;
    const closed = db.select({ count: sql<number>`count(*)` }).from(cases).where(eq(cases.status, 'closed')).get()?.count || 0;
    const archived = db.select({ count: sql<number>`count(*)` }).from(cases).where(eq(cases.status, 'archived')).get()?.count || 0;
    const highPriority = db.select({ count: sql<number>`count(*)` }).from(cases).where(eq(cases.priority, 'high')).get()?.count || 0;
    
    return { total, active, pending, closed, archived, highPriority };
  },

  async checkClientExists(clientId: string): Promise<boolean> {
    const result = db.select({ id: clients.id }).from(clients).where(eq(clients.id, clientId)).get();
    return !!result;
  },

  // Case Notes CRUD
  async listNotes(caseId: string) {
    return db.select({
      id: caseNotes.id,
      caseId: caseNotes.caseId,
      content: caseNotes.content,
      authorId: caseNotes.authorId,
      authorName: users.name,
      createdAt: caseNotes.createdAt,
      updatedAt: caseNotes.updatedAt
    })
    .from(caseNotes)
    .leftJoin(users, eq(caseNotes.authorId, users.id))
    .where(eq(caseNotes.caseId, caseId))
    .orderBy(desc(caseNotes.createdAt))
    .all();
  },

  async addNote(caseId: string, content: string, authorId: string) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    db.insert(caseNotes).values({
      id,
      caseId,
      authorId,
      content,
      createdAt: now,
      updatedAt: now,
    }).run();
    return id;
  },

  async updateNote(noteId: string, content: string, authorId: string) {
    const now = new Date().toISOString();
    db.update(caseNotes).set({
      content,
      updatedAt: now,
    }).where(eq(caseNotes.id, noteId)).run();
  },

  async deleteNote(noteId: string, userId: string) {
    db.delete(caseNotes).where(eq(caseNotes.id, noteId)).run();
  },

  // Case Parties CRUD
  async listParties(caseId: string) {
    return db.select().from(caseParties).where(eq(caseParties.caseId, caseId)).orderBy(desc(caseParties.createdAt)).all();
  },

  async addParty(caseId: string, data: any, authorId: string) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.insert(caseParties).values({
      id,
      caseId,
      name: data.name,
      role: data.role,
      phone: data.phone || null,
      email: data.email || null,
      address: data.address || null,
      organization: data.organization || null,
      notes: data.notes || null,
      createdAt: now,
      updatedAt: now,
    }).run();
    return id;
  },

  async updateParty(partyId: string, data: any, authorId: string) {
    const now = new Date().toISOString();
    db.update(caseParties).set({
      name: data.name,
      role: data.role,
      phone: data.phone || null,
      email: data.email || null,
      address: data.address || null,
      organization: data.organization || null,
      notes: data.notes || null,
      updatedAt: now,
    }).where(eq(caseParties.id, partyId)).run();
  },

  async deleteParty(partyId: string, userId: string) {
    db.delete(caseParties).where(eq(caseParties.id, partyId)).run();
  }
};
