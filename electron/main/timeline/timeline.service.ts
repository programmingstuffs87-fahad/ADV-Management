import { timelineRepository } from './timeline.repository';
import { authService } from '../auth/service';

export interface TimelineItem {
  id: string;
  type: 'hearing' | 'task' | 'document' | 'invoice' | 'payment' | 'auditLog' | 'status_change' | 'note' | 'communication';
  title: string;
  description?: string;
  date: string;
  metadata?: any;
}

export const timelineService = {
  async getCaseTimeline(caseId: string): Promise<TimelineItem[]> {
    authService.requireAuth('cases.view');
    const items: TimelineItem[] = [];

    const [hearings, tasks, documents, invoices, payments, auditLogs, statusHistory, notes, comms] = await Promise.all([
      timelineRepository.getCaseHearings(caseId),
      timelineRepository.getCaseTasks(caseId),
      timelineRepository.getCaseDocuments(caseId),
      timelineRepository.getCaseInvoices(caseId),
      timelineRepository.getCasePayments(caseId),
      timelineRepository.getCaseAuditLogs(caseId),
      timelineRepository.getCaseStatusHistory(caseId),
      timelineRepository.getCaseNotes(caseId),
      timelineRepository.getCaseCommunications(caseId)
    ]);

    hearings.forEach(h => items.push({
      id: h.id, type: 'hearing', title: h.purpose || 'Hearing', date: h.hearingDate, description: h.notes || undefined
    }));
    tasks.forEach(t => items.push({
      id: t.id, type: 'task', title: t.title, date: t.dueDate || t.createdAt, description: t.description || undefined
    }));
    documents.forEach(d => items.push({
      id: d.id, type: 'document', title: d.name, date: d.createdAt, description: d.description || undefined
    }));
    invoices.forEach(i => items.push({
      id: i.id, type: 'invoice', title: i.invoiceNumber, date: i.issueDate, description: `Amount: ${i.total}`
    }));
    payments.forEach(p => items.push({
      id: p.id, type: 'payment', title: p.referenceNumber || 'Payment', date: p.paymentDate, description: `Amount: ${p.amount}`
    }));
    auditLogs.forEach(a => items.push({
      id: a.id, type: 'auditLog', title: a.action, date: a.timestamp, description: a.metadata ? JSON.stringify(a.metadata) : undefined
    }));
    statusHistory.forEach(s => items.push({
      id: s.id, type: 'status_change', title: `Status changed to ${s.newStatus}`, date: s.createdAt, description: s.reason || undefined
    }));
    notes.forEach(n => items.push({
      id: n.id, type: 'note', title: 'Note Added', date: n.createdAt, description: n.content
    }));
    comms.forEach(c => items.push({
      id: c.id, type: 'communication', title: `Communication (${c.channel})`, date: c.createdAt, description: c.message
    }));

    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  async getClientTimeline(clientId: string): Promise<TimelineItem[]> {
    authService.requireAuth('clients.view');
    const items: TimelineItem[] = [];

    const [hearings, tasks, documents, invoices, payments, auditLogs, comms] = await Promise.all([
      timelineRepository.getClientHearings(clientId),
      timelineRepository.getClientTasks(clientId),
      timelineRepository.getClientDocuments(clientId),
      timelineRepository.getClientInvoices(clientId),
      timelineRepository.getClientPayments(clientId),
      timelineRepository.getClientAuditLogs(clientId),
      timelineRepository.getClientCommunications(clientId)
    ]);

    hearings.forEach(h => items.push({
      id: h.id, type: 'hearing', title: h.purpose || 'Hearing', date: h.hearingDate, description: h.notes || undefined
    }));
    tasks.forEach(t => items.push({
      id: t.id, type: 'task', title: t.title, date: t.dueDate || t.createdAt, description: t.description || undefined
    }));
    documents.forEach(d => items.push({
      id: d.id, type: 'document', title: d.name, date: d.createdAt, description: d.description || undefined
    }));
    invoices.forEach(i => items.push({
      id: i.id, type: 'invoice', title: i.invoiceNumber, date: i.issueDate, description: `Amount: ${i.total}`
    }));
    payments.forEach(p => items.push({
      id: p.id, type: 'payment', title: p.referenceNumber || 'Payment', date: p.paymentDate, description: `Amount: ${p.amount}`
    }));
    auditLogs.forEach(a => items.push({
      id: a.id, type: 'auditLog', title: a.action, date: a.timestamp, description: a.metadata ? JSON.stringify(a.metadata) : undefined
    }));
    comms.forEach(c => items.push({
      id: c.id, type: 'communication', title: `Communication (${c.channel})`, date: c.createdAt, description: c.message
    }));

    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
};
