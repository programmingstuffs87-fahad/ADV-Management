import { db } from '../db/index';
import { clients, cases, hearings, tasks, documents, invoices, users, auditLogs } from '../db/schema';

export const reportsRepository = {
  async getReportData(category: string, reportName: string, filters: any) {
    let results: any[] = [];
    switch (category) {
      case 'case': results = db.select().from(cases).all(); break;
      case 'client': results = db.select().from(clients).all(); break;
      case 'hearing': results = db.select().from(hearings).all(); break;
      case 'task': results = db.select().from(tasks).all(); break;
      case 'document': results = db.select().from(documents).all(); break;
      case 'finance': results = db.select().from(invoices).all(); break;
      case 'staff': results = db.select().from(users).all(); break;
      case 'audit': results = db.select().from(auditLogs).all(); break;
      default: return [];
    }

    if (filters) {
      results = results.filter(row => {
        let match = true;
        if (filters.status && row.status !== undefined && row.status !== filters.status) match = false;
        if (filters.startDate && row.createdAt && row.createdAt < filters.startDate) match = false;
        if (filters.endDate && row.createdAt && row.createdAt > filters.endDate) match = false;
        return match;
      });
    }

    return results;
  }
};
