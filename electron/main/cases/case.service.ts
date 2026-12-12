import { caseRepository } from './case.repository';
import { caseValidation } from './case.validation';
import { authService } from '../auth/service';
import { db } from '../db/index';
import { hearings, tasks, invoices, payments, caseStatusHistory, auditLogs } from '../db/schema';
import { inArray, eq, sql, and, gte, ne } from 'drizzle-orm';
import crypto from 'node:crypto';
import { notificationRepository } from '../notifications/notification.repository';

export const caseService = {
  async list(params: { search?: string; status?: string; caseType?: string; priority?: string; assignedTo?: string; clientId?: string }) {
    authService.requireAuth('cases.view');
    const result = await caseRepository.list(params);
    const records = result.data;
    
    if (records.length === 0) return result;

    const caseIds = records.map(r => r.id);

    // Fetch upcoming hearings
    const today = new Date().toISOString().split('T')[0];
    const upcomingHearings = db.select({
      caseId: hearings.caseId,
      date: sql<string>`MIN(${hearings.hearingDate})`
    })
    .from(hearings)
    .where(and(inArray(hearings.caseId, caseIds), gte(hearings.hearingDate, today)))
    .groupBy(hearings.caseId)
    .all();

    // Fetch pending tasks count
    const pendingTasks = db.select({
      caseId: tasks.caseId,
      count: sql<number>`COUNT(*)`
    })
    .from(tasks)
    .where(and(inArray(tasks.caseId as any, caseIds), ne(tasks.status, 'completed')))
    .groupBy(tasks.caseId)
    .all();

    // Fetch invoices sum
    const invoiceSums = db.select({
      caseId: invoices.caseId,
      total: sql<number>`SUM(${invoices.amount})`
    })
    .from(invoices)
    .where(inArray(invoices.caseId as any, caseIds))
    .groupBy(invoices.caseId)
    .all();

    // Fetch payments sum
    // payments.amount is stored in paisa, so divide by 100 for actual amount or keep as is? Invoices seem to use real('amount').
    const paymentSums = db.select({
      caseId: payments.caseId,
      total: sql<number>`SUM(${payments.amount})`
    })
    .from(payments)
    .where(inArray(payments.caseId as any, caseIds))
    .groupBy(payments.caseId)
    .all();

    const hearingMap = new Map(upcomingHearings.map(h => [h.caseId, h.date]));
    const taskMap = new Map(pendingTasks.map(t => [t.caseId, t.count]));
    const invoiceMap = new Map(invoiceSums.map(i => [i.caseId, i.total || 0]));
    const paymentMap = new Map(paymentSums.map(p => [p.caseId, (p.total || 0) / 100])); // Assuming paisa -> unit

    return {
      ...result,
      data: records.map(c => {
        const totalInvoiced = invoiceMap.get(c.id) || 0;
        const totalPaid = paymentMap.get(c.id) || 0;
        return {
          ...c,
          type: c.caseType, // Map caseType to type for frontend if needed
          upcomingHearing: hearingMap.get(c.id) || null,
          pendingTasks: taskMap.get(c.id) || 0,
          totalInvoiced,
          totalPaid,
          outstandingBalance: totalInvoiced - totalPaid,
        };
      })
    };
  },

  async getById(id: string) {
    authService.requireAuth('cases.view');
    const caseRecord = await caseRepository.getById(id);
    if (!caseRecord) throw new Error('Case not found');
    
    return {
      ...caseRecord,
      type: caseRecord.caseType,
    };
  },

  async create(data: any) {
    const userId = authService.requireAuth('cases.create');
    const validData = caseValidation.validateCreate(data);

    const clientExists = await caseRepository.checkClientExists(validData.clientId);
    if (!clientExists) {
      throw new Error('Invalid client ID');
    }

    let caseNumber = data.caseNumber;
    if (!caseNumber) {
      const year = new Date().getFullYear().toString();
      const latestNum = await caseRepository.getLatestCaseNumber(year);
      let nextNum = 1;
      if (latestNum && latestNum.startsWith(`CS-${year}-`)) {
        const parsed = parseInt(latestNum.split('-')[2], 10);
        if (!isNaN(parsed)) {
          nextNum = parsed + 1;
        }
      }
      caseNumber = `CS-${year}-${String(nextNum).padStart(3, '0')}`;
    } else {
      const isDuplicate = await caseRepository.checkDuplicates({ caseNumber });
      if (isDuplicate) throw new Error(`Case number ${caseNumber} already exists`);
    }
    
    const dbData = { ...validData, caseNumber };
    const id = await caseRepository.create(dbData, userId);

    if (validData.leadAdvocateId && validData.leadAdvocateId !== userId) {
      await notificationRepository.create({
        userId: validData.leadAdvocateId,
        type: 'case',
        title: 'New Case Assigned',
        message: `You have been assigned a new case: ${caseNumber}`,
        linkPage: 'cases',
        linkId: id
      });
    }

    return { id, caseNumber };
  },

  async update(id: string, data: any) {
    const userId = authService.requireAuth('cases.update');
    
    const existing = await caseRepository.getById(id);
    if (!existing) throw new Error('Case not found');

    const validData = caseValidation.validateUpdate(data);
    await caseRepository.update(id, validData, userId);

    if (validData.status && validData.status !== existing.status) {
      db.insert(caseStatusHistory).values({
        id: crypto.randomUUID(),
        caseId: id,
        previousStatus: existing.status,
        newStatus: validData.status,
        changedById: userId,
        reason: validData.statusReason || null,
        createdAt: new Date().toISOString()
      }).run();

      const notifyUsers = new Set<string>();
      if (existing.leadAdvocateId && existing.leadAdvocateId !== userId) notifyUsers.add(existing.leadAdvocateId);
      
      const createLog = db.select().from(auditLogs).where(and(eq(auditLogs.entityType, 'case'), eq(auditLogs.action, 'create'), eq(auditLogs.entityId, id))).get();
      if (createLog && createLog.userId && createLog.userId !== userId) notifyUsers.add(createLog.userId);

      for (const uId of notifyUsers) {
        await notificationRepository.create({
          userId: uId,
          type: 'case',
          title: 'Case Status Changed',
          message: `Case ${existing.caseNumber} status changed to ${validData.status}`,
          linkPage: 'cases',
          linkId: id
        });
      }
    }

    return true;
  },

  async changeStatus(id: string, newStatus: string, reason?: string) {
    const userId = authService.requireAuth('cases.update');
    const existing = await caseRepository.getById(id);
    await caseRepository.changeStatus(id, newStatus, reason, userId);

    if (existing && existing.status !== newStatus) {
      db.insert(caseStatusHistory).values({
        id: crypto.randomUUID(),
        caseId: id,
        previousStatus: existing.status,
        newStatus,
        changedById: userId,
        reason: reason || null,
        createdAt: new Date().toISOString()
      }).run();

      const notifyUsers = new Set<string>();
      if (existing.leadAdvocateId && existing.leadAdvocateId !== userId) notifyUsers.add(existing.leadAdvocateId);
      
      const createLog = db.select().from(auditLogs).where(and(eq(auditLogs.entityType, 'case'), eq(auditLogs.action, 'create'), eq(auditLogs.entityId, id))).get();
      if (createLog && createLog.userId && createLog.userId !== userId) notifyUsers.add(createLog.userId);

      for (const uId of notifyUsers) {
        await notificationRepository.create({
          userId: uId,
          type: 'case',
          title: 'Case Status Changed',
          message: `Case ${existing.caseNumber} status changed to ${newStatus}`,
          linkPage: 'cases',
          linkId: id
        });
      }
    }

    return true;
  },

  async archive(id: string) {
    const userId = authService.requireAuth('cases.delete');
    const existing = await caseRepository.getById(id);
    if (!existing) throw new Error('Case not found');

    await caseRepository.archive(id, userId);

    if (existing.status !== 'archived') {
      db.insert(caseStatusHistory).values({
        id: crypto.randomUUID(),
        caseId: id,
        previousStatus: existing.status,
        newStatus: 'archived',
        changedById: userId,
        reason: 'Archived case',
        createdAt: new Date().toISOString()
      }).run();
    }

    return true;
  },

  async restore(id: string) {
    const userId = authService.requireAuth('cases.update');
    await caseRepository.restore(id, userId);
    return true;
  },

    async conflictCheck(data: any) {
    authService.requireAuth('cases.view');
    return caseRepository.conflictCheck(data);
  },
  async checkDuplicates(data: { caseNumber: string }) {
    authService.requireAuth('cases.view');
    return caseRepository.checkDuplicates(data);
  },

  async getTimeline(id: string) {
    authService.requireAuth('cases.view');
    return caseRepository.getTimeline(id);
  },

  async getStats() {
    authService.requireAuth('cases.view');
    return caseRepository.getStats();
  },

  async listNotes(id: string) {
    authService.requireAuth('cases.view');
    return caseRepository.listNotes(id);
  },

  async addNote(id: string, content: string) {
    const userId = authService.requireAuth('cases.update');
    return caseRepository.addNote(id, content, userId);
  },

  async updateNote(noteId: string, content: string) {
    const userId = authService.requireAuth('cases.update');
    return caseRepository.updateNote(noteId, content, userId);
  },

  async deleteNote(noteId: string) {
    const userId = authService.requireAuth('cases.delete');
    return caseRepository.deleteNote(noteId, userId);
  },

  async listParties(id: string) {
    authService.requireAuth('cases.view');
    return caseRepository.listParties(id);
  },

  async addParty(id: string, data: any) {
    const userId = authService.requireAuth('cases.update');
    return caseRepository.addParty(id, data, userId);
  },

  async updateParty(partyId: string, data: any) {
    const userId = authService.requireAuth('cases.update');
    return caseRepository.updateParty(partyId, data, userId);
  },

  async deleteParty(partyId: string) {
    const userId = authService.requireAuth('cases.delete');
    return caseRepository.deleteParty(partyId, userId);
  }
};
