import { db } from '../db/index';
import { clients, cases, tasks, hearings, documents, invoices, payments, users, courts, judges, caseParties, documentPages } from '../db/schema';
import { like, or, sql } from 'drizzle-orm';

export interface SearchResult {
  id: string;
  type: 'client' | 'case' | 'task' | 'hearing' | 'document' | 'invoice' | 'payment' | 'user' | 'court' | 'judge' | 'case_party' | 'document_page';
  title: string;
  subtitle: string;
  route: string;
  snippet?: string;
  pageNumber?: number;
}

const normalizeQuery = (query: string): string => {
  return query.trim().replace(/[%_]/g, '\\$&');
};

export const searchRepository = {
  async searchClients(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(clients)
      .where(or(like(clients.name, `%${q}%`), like(clients.clientNumber, `%${q}%`)))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'client', title: r.name, subtitle: r.clientNumber || 'Client', route: `/clients/${r.id}` }));
  },

  async searchCases(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(cases)
      .where(or(like(cases.title, `%${q}%`), like(cases.caseNumber, `%${q}%`)))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'case', title: r.title, subtitle: r.caseNumber, route: `/cases/${r.id}` }));
  },

  async searchTasks(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(tasks)
      .where(like(tasks.title, `%${q}%`))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'task', title: r.title, subtitle: r.status, route: `/tasks/${r.id}` }));
  },

  async searchHearings(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(hearings)
      .where(or(like(hearings.court, `%${q}%`), like(hearings.judge, `%${q}%`), like(hearings.purpose, `%${q}%`)))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'hearing', title: r.purpose || 'Hearing', subtitle: r.hearingDate, route: `/cases/${r.caseId}/hearings/${r.id}` }));
  },

  async searchDocuments(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(documents)
      .where(like(documents.name, `%${q}%`))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'document', title: r.name, subtitle: r.documentType, route: `/documents/${r.id}` }));
  },

  async searchInvoices(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(invoices)
      .where(like(invoices.invoiceNumber, `%${q}%`))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'invoice', title: r.invoiceNumber, subtitle: r.status, route: `/finance/invoices/${r.id}` }));
  },

  async searchPayments(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(payments)
      .where(like(payments.referenceNumber, `%${q}%`))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'payment', title: r.referenceNumber || 'Payment', subtitle: r.status, route: `/finance/payments/${r.id}` }));
  },

  async searchUsers(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(users)
      .where(or(like(users.name, `%${q}%`), like(users.username, `%${q}%`)))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'user', title: r.name, subtitle: r.username, route: `/team/${r.id}` }));
  },

  async searchCourts(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(courts)
      .where(like(courts.name, `%${q}%`))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'court', title: r.name, subtitle: r.city || 'Court', route: `/courts/${r.id}` }));
  },

  async searchJudges(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(judges)
      .where(like(judges.name, `%${q}%`))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'judge', title: r.name, subtitle: r.title || 'Judge', route: `/judges/${r.id}` }));
  },

  async searchCaseParties(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select().from(caseParties)
      .where(like(caseParties.name, `%${q}%`))
      .limit(Number(limit) || 50);
    return results.map(r => ({ id: r.id, type: 'case_party', title: r.name, subtitle: r.role, route: `/cases/${r.caseId}` }));
  },

  async searchDocumentPages(query: string, limit: number): Promise<SearchResult[]> {
    const q = normalizeQuery(query);
    const results = await db.select({
      id: documentPages.id,
      documentId: documentPages.documentId,
      pageNumber: documentPages.pageNumber,
      textContent: documentPages.textContent,
      documentName: documents.name
    }).from(documentPages)
      .innerJoin(documents, sql`${documentPages.documentId} = ${documents.id}`)
      .where(like(documentPages.textContent, `%${q}%`))
      .limit(Number(limit) || 50);

    return results.map(r => {
      let snippet = r.textContent || '';
      const lowerText = snippet.toLowerCase();
      const lowerQuery = q.toLowerCase();
      const idx = lowerText.indexOf(lowerQuery);
      if (idx !== -1) {
        const start = Math.max(0, idx - 40);
        const end = Math.min(snippet.length, idx + q.length + 40);
        snippet = (start > 0 ? '...' : '') + snippet.substring(start, end).replace(/\n/g, ' ') + (end < snippet.length ? '...' : '');
      } else {
        snippet = snippet.substring(0, 100) + '...';
      }

      return {
        id: r.id,
        type: 'document_page',
        title: `Page ${r.pageNumber} of ${r.documentName}`,
        subtitle: `Match found in document`,
        route: `/documents/${r.documentId}`,
        snippet,
        pageNumber: r.pageNumber
      };
    });
  }
};
