import { eq, desc, asc, like, or, and, sql, gte, lte, ne } from 'drizzle-orm';
import { db } from '../db';
import { hearings, cases, clients, auditLogs, hearingHistory } from '../db/schema';
import crypto from 'node:crypto';

export const hearingRepository = {
  async create(data: any, userId: string): Promise<any> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.insert(hearings).values({
        id,
        ...data,
        createdAt: now,
        updatedAt: now
      }).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'create',
        entityType: 'hearing',
        entityId: id,
        timestamp: now,
      }).run();
    });
    
    return this.getById(id);
  },

  async getById(id: string): Promise<any> {
    const result = db
      .select({
        hearing: hearings,
        case: cases,
        client: clients
      })
      .from(hearings)
      .leftJoin(cases, eq(hearings.caseId, cases.id))
      .leftJoin(clients, eq(cases.clientId, clients.id))
      .where(eq(hearings.id, id))
      .get();
      
    if (!result) return null;
    return this.mapToDto(result);
  },

  async update(id: string, data: any, userId: string): Promise<any> {
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.update(hearings).set({ ...data, updatedAt: now }).where(eq(hearings.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'update',
        entityType: 'hearing',
        entityId: id,
        timestamp: now,
      }).run();
    });

    return this.getById(id);
  },

  async delete(id: string, userId: string): Promise<void> {
    const now = new Date().toISOString();
    db.transaction((tx) => {
      tx.delete(hearings).where(eq(hearings.id, id)).run();
      
      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'delete',
        entityType: 'hearing',
        entityId: id,
        timestamp: now,
      }).run();
    });
  },

  async complete(id: string, data: any, userId: string): Promise<any> {
    const now = new Date().toISOString();
    db.transaction((tx) => {
      tx.update(hearings).set({ 
        status: data.status, 
        outcome: data.outcome, 
        orderSummary: data.orderSummary,
        notes: data.notes ? data.notes : undefined,
        updatedAt: now 
      }).where(eq(hearings.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'complete',
        entityType: 'hearing',
        entityId: id,
        timestamp: now,
      }).run();
    });

    return this.getById(id);
  },

  async adjourn(id: string, data: any, userId: string): Promise<any> {
    const now = new Date().toISOString();
    db.transaction((tx) => {
      // First, create the next hearing
      const nextHearingId = crypto.randomUUID();
      const currentHearing = tx.select().from(hearings).where(eq(hearings.id, id)).get();
      
      if (currentHearing) {
        tx.insert(hearings).values({
          id: nextHearingId,
          caseId: currentHearing.caseId,
          hearingType: currentHearing.hearingType,
          hearingDate: data.nextHearingDate,
          hearingTime: data.nextHearingTime,
          court: currentHearing.court,
          judge: currentHearing.judge,
          courtroom: currentHearing.courtroom,
          bench: currentHearing.bench,
          purpose: currentHearing.purpose,
          status: 'scheduled',
          responsibleAdvocateId: currentHearing.responsibleAdvocateId,
          assignedStaffId: currentHearing.assignedStaffId,
          createdAt: now,
          updatedAt: now
        }).run();

        // Now update the current hearing to 'adjourned'
        tx.update(hearings).set({ 
          status: 'adjourned', 
          adjournmentReason: data.adjournmentReason,
          nextHearingId: nextHearingId,
          notes: data.notes ? data.notes : undefined,
          updatedAt: now 
        }).where(eq(hearings.id, id)).run();

        tx.insert(auditLogs).values({
          id: crypto.randomUUID(),
          userId,
          action: 'adjourn',
          entityType: 'hearing',
          entityId: id,
          timestamp: now,
        }).run();
      }
    });

    return this.getById(id);
  },

  async reschedule(id: string, data: any, userId: string): Promise<any> {
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      const currentHearing = tx.select().from(hearings).where(eq(hearings.id, id)).get();
      
      if (currentHearing) {
        // Create history log
        tx.insert(hearingHistory).values({
          id: crypto.randomUUID(),
          hearingId: id,
          previousDate: currentHearing.hearingDate,
          previousTime: currentHearing.hearingTime,
          newDate: data.newDate,
          newTime: data.newTime,
          reason: data.reason,
          userId: userId,
          createdAt: now
        }).run();

        // Update hearing
        tx.update(hearings).set({
          hearingDate: data.newDate,
          hearingTime: data.newTime,
          updatedAt: now
        }).where(eq(hearings.id, id)).run();

        tx.insert(auditLogs).values({
          id: crypto.randomUUID(),
          userId,
          action: 'reschedule',
          entityType: 'hearing',
          entityId: id,
          timestamp: now,
        }).run();
      }
    });

    return this.getById(id);
  },

  async checkConflicts(date: string, startTime: string | undefined, endTime: string | undefined, advocateId: string | undefined, court: string | undefined, caseId: string | undefined, excludeHearingId: string | undefined): Promise<any> {
    const conditions = [];
    conditions.push(eq(hearings.hearingDate, date));
    conditions.push(ne(hearings.status, 'cancelled'));
    
    if (excludeHearingId) {
      conditions.push(ne(hearings.id, excludeHearingId));
    }
    
    // For simplicity, checking if there are ANY hearings on the same date for the same entities.
    // If time is provided, we can do more specific checks in service or here.
    
    const conflicts = {
      advocate: false,
      court: false,
      case: false,
      details: [] as any[]
    };

    const rows = db.select({
      id: hearings.id,
      advocateId: hearings.responsibleAdvocateId,
      court: hearings.court,
      caseId: hearings.caseId,
      hearingTime: hearings.hearingTime,
      endTime: hearings.endTime
    })
    .from(hearings)
    .where(and(...conditions))
    .all();

    for (const row of rows) {
      let isTimeOverlap = false;
      if (!startTime || !row.hearingTime) {
        // If times aren't fully specified, consider date-level overlap as a potential conflict
        isTimeOverlap = true; 
      } else {
        // Basic time overlap logic assuming HH:MM formats
        const t1Start = startTime;
        const t1End = endTime || startTime; // If no end time, assume it's instantaneous or full day
        const t2Start = row.hearingTime;
        const t2End = row.endTime || row.hearingTime;
        
        if (t1Start <= t2End && t1End >= t2Start) {
          isTimeOverlap = true;
        }
      }

      if (isTimeOverlap) {
        if (advocateId && row.advocateId === advocateId) {
          conflicts.advocate = true;
          conflicts.details.push({ type: 'advocate', hearingId: row.id });
        }
        if (court && row.court === court) {
          conflicts.court = true;
          conflicts.details.push({ type: 'court', hearingId: row.id });
        }
        if (caseId && row.caseId === caseId) {
          conflicts.case = true;
          conflicts.details.push({ type: 'case', hearingId: row.id });
        }
      }
    }

    return conflicts;
  },

  async getDashboardStats(): Promise<any> {
    const todayStr = new Date().toISOString().split('T')[0];
    
    const todayHearingsResult = db.select({ count: sql<number>`count(*)` })
      .from(hearings)
      .where(and(eq(hearings.hearingDate, todayStr), ne(hearings.status, 'cancelled')))
      .get();
      
    const upcomingHearingsResult = db.select({ count: sql<number>`count(*)` })
      .from(hearings)
      .where(and(gte(hearings.hearingDate, todayStr), ne(hearings.status, 'cancelled'), ne(hearings.hearingDate, todayStr)))
      .get();
      
    return {
      todayCount: todayHearingsResult?.count || 0,
      upcomingCount: upcomingHearingsResult?.count || 0
    };
  },

    async getStats(): Promise<any> {
    const pad = (n: number) => n.toString().padStart(2, '0');
    const d = new Date();
    const todayStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    const total = db.select({ count: sql<number>`count(*)` }).from(hearings).get()?.count || 0;
    const today = db.select({ count: sql<number>`count(*)` }).from(hearings).where(eq(hearings.hearingDate, todayStr)).get()?.count || 0;
    const upcoming = db.select({ count: sql<number>`count(*)` }).from(hearings).where(and(gte(hearings.hearingDate, todayStr), eq(hearings.status, 'scheduled'))).get()?.count || 0;
    const adjourned = db.select({ count: sql<number>`count(*)` }).from(hearings).where(eq(hearings.status, 'adjourned')).get()?.count || 0;
    const completed = db.select({ count: sql<number>`count(*)` }).from(hearings).where(eq(hearings.status, 'completed')).get()?.count || 0;

    return { all: total, today, upcoming, adjourned, completed };
  },
  async list(filter: any = {}) {
    const conditions = [];

    if (filter.status) {
      conditions.push(eq(hearings.status, filter.status));
    }
    if (filter.caseId) {
      conditions.push(eq(hearings.caseId, filter.caseId));
    }
    if (filter.clientId) {
      conditions.push(eq(cases.clientId, filter.clientId));
    }
    if (filter.advocateId) {
      conditions.push(eq(hearings.responsibleAdvocateId, filter.advocateId));
    }
    if (filter.court) {
      conditions.push(eq(hearings.court, filter.court));
    }
    if (filter.date) {
      conditions.push(eq(hearings.hearingDate, filter.date));
    }
    if (filter.dateFrom) {
      conditions.push(gte(hearings.hearingDate, filter.dateFrom));
    }
    if (filter.dateTo) {
      conditions.push(lte(hearings.hearingDate, filter.dateTo));
    }
    if (filter.search) {
      const searchTerm = `%${filter.search}%`;
      conditions.push(
        or(
          like(cases.caseNumber, searchTerm),
          like(cases.title, searchTerm),
          like(clients.name, searchTerm),
          like(hearings.court, searchTerm),
          like(hearings.judge, searchTerm)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const limit = filter.limit || 50;
    const offset = filter.offset || 0;

    const rows = db
      .select({
        hearing: hearings,
        case: cases,
        client: clients
      })
      .from(hearings)
      .leftJoin(cases, eq(hearings.caseId, cases.id))
      .leftJoin(clients, eq(cases.clientId, clients.id))
      .where(whereClause)
      .orderBy(asc(hearings.hearingDate), asc(hearings.hearingTime))
      .limit(Number(limit) || 50)
      .offset(Number(offset) || 0)
      .all();

    const totalResult = db
      .select({ count: sql<number>`count(*)` })
      .from(hearings)
      .leftJoin(cases, eq(hearings.caseId, cases.id))
      .leftJoin(clients, eq(cases.clientId, clients.id))
      .where(whereClause)
      .get();

    const totalCount = totalResult?.count || 0;
    return {
      data: rows.map(r => this.mapToDto(r)),
      total: totalCount,
      page: Math.floor(offset / limit) + 1,
      pageSize: limit,
      totalPages: Math.ceil(totalCount / limit)
    };
  },

  mapToDto(row: any) {
    return {
      ...row.hearing,
      caseNumber: row.case?.caseNumber || '',
      caseTitle: row.case?.title || '',
      clientId: row.client?.id || row.case?.clientId || '',
      clientName: row.client?.name || '',
      court: row.hearing.court || row.case?.court || '',
      judge: row.hearing.judge || row.case?.judge || ''
    };
  }
};
