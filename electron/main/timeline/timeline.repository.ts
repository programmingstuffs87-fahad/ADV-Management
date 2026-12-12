import { db } from '../db/index';
import { hearings, tasks, documents, invoices, payments, auditLogs, cases, caseStatusHistory, caseNotes, communications } from '../db/schema';
import { eq } from 'drizzle-orm';

export const timelineRepository = {
  async getCaseHearings(caseId: string) {
    return db.select().from(hearings).where(eq(hearings.caseId, caseId)).all();
  },
  async getCaseTasks(caseId: string) {
    return db.select().from(tasks).where(eq(tasks.caseId, caseId)).all();
  },
  async getCaseDocuments(caseId: string) {
    return db.select().from(documents).where(eq(documents.caseId, caseId)).all();
  },
  async getCaseInvoices(caseId: string) {
    return db.select().from(invoices).where(eq(invoices.caseId, caseId)).all();
  },
  async getCasePayments(caseId: string) {
    return db.select().from(payments).where(eq(payments.caseId, caseId)).all();
  },
  async getCaseAuditLogs(caseId: string) {
    return db.select().from(auditLogs).where(eq(auditLogs.entityId, caseId)).all();
  },
  async getCaseStatusHistory(caseId: string) {
    return db.select().from(caseStatusHistory).where(eq(caseStatusHistory.caseId, caseId)).all();
  },
  async getCaseNotes(caseId: string) {
    return db.select().from(caseNotes).where(eq(caseNotes.caseId, caseId)).all();
  },
  async getCaseCommunications(caseId: string) {
    return db.select().from(communications).where(eq(communications.caseId, caseId)).all();
  },

  async getClientHearings(clientId: string) {
    const results = await db.select({ hearing: hearings })
      .from(hearings)
      .innerJoin(cases, eq(hearings.caseId, cases.id))
      .where(eq(cases.clientId, clientId)).all();
    return results.map(r => r.hearing);
  },
  async getClientTasks(clientId: string) {
    return db.select().from(tasks).where(eq(tasks.clientId, clientId)).all();
  },
  async getClientDocuments(clientId: string) {
    return db.select().from(documents).where(eq(documents.clientId, clientId)).all();
  },
  async getClientInvoices(clientId: string) {
    return db.select().from(invoices).where(eq(invoices.clientId, clientId)).all();
  },
  async getClientPayments(clientId: string) {
    return db.select().from(payments).where(eq(payments.clientId, clientId)).all();
  },
  async getClientAuditLogs(clientId: string) {
    return db.select().from(auditLogs).where(eq(auditLogs.entityId, clientId)).all();
  },
  async getClientCommunications(clientId: string) {
    return db.select().from(communications).where(eq(communications.clientId, clientId)).all();
  }
};
