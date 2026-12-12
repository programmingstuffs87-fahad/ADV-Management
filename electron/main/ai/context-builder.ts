import { db } from '../db';
import { cases, clients, hearings, tasks, documents, documentPages, invoices } from '../db/schema';
import { eq, desc, asc, gte, and, ne } from 'drizzle-orm';

export interface SourceReference {
  type: 'case' | 'client' | 'hearing' | 'task' | 'document';
  id: string;
  label: string;
  route?: string;
}

export interface ContextResult {
  contextText: string;
  sources: SourceReference[];
}

export class ContextBuilder {
  /**
   * Deterministically builds targeted, authorized context for an AI query.
   * Respects RBAC permissions, limits context size, and isolates untrusted document/text data.
   */
  static async buildContext(
    prompt: string,
    contextData?: { caseId?: string; clientId?: string; documentId?: string },
    userPermissions: string[] = []
  ): Promise<ContextResult> {
    const hasPermission = (perm: string) => 
      userPermissions.includes('*') || userPermissions.includes(perm);

    const sources: SourceReference[] = [];
    const contextSections: string[] = [];

    const lowerPrompt = prompt.toLowerCase();
    const today = new Date().toISOString().split('T')[0];

    // 1. SPECIFIC CASE CONTEXT
    if (contextData?.caseId && hasPermission('cases.view')) {
      const caseRecords = db.select().from(cases).where(eq(cases.id, contextData.caseId)).all();
      if (caseRecords.length > 0) {
        const c = caseRecords[0];
        sources.push({
          type: 'case',
          id: c.id,
          label: `Case: ${c.caseNumber} - ${c.title}`,
          route: `/cases/${c.id}`
        });

        let caseSection = `[TARGET CASE FILE]\nTitle: ${c.title}\nCase Number: ${c.caseNumber}\nStatus: ${c.status}\nType: ${c.caseType || 'N/A'}\nPriority: ${c.priority || 'medium'}\nCourt: ${c.court || 'N/A'}\nFiling Date: ${c.filingDate || 'N/A'}\nDescription: ${c.description || 'N/A'}`;

        if (c.clientId && hasPermission('clients.view')) {
          const clientRecords = db.select().from(clients).where(eq(clients.id, c.clientId)).all();
          if (clientRecords.length > 0) {
            const client = clientRecords[0];
            caseSection += `\nClient: ${client.name} (${client.type || 'individual'}) - Phone: ${client.phone || 'N/A'}`;
            sources.push({
              type: 'client',
              id: client.id,
              label: `Client: ${client.name}`,
              route: `/clients/${client.id}`
            });
          }
        }

        // Upcoming hearings for this case
        if (hasPermission('hearings.view')) {
          const caseHearings = db.select().from(hearings)
            .where(eq(hearings.caseId, c.id))
            .orderBy(asc(hearings.hearingDate))
            .limit(5)
            .all();

          if (caseHearings.length > 0) {
            caseSection += `\n\nUpcoming Hearings for this case:`;
            for (const h of caseHearings) {
              caseSection += `\n- Date: ${h.hearingDate} ${h.hearingTime || ''} | Court: ${h.court || 'N/A'} | Purpose: ${h.purpose || 'Hearing'} | Status: ${h.status}`;
              sources.push({
                type: 'hearing',
                id: h.id,
                label: `Hearing: ${h.hearingDate} (${h.purpose || 'Hearing'})`,
                route: `/hearings`
              });
            }
          }
        }

        // Pending tasks for this case
        if (hasPermission('tasks.view')) {
          const caseTasks = db.select().from(tasks)
            .where(and(eq(tasks.caseId, c.id), ne(tasks.status, 'completed')))
            .limit(5)
            .all();

          if (caseTasks.length > 0) {
            caseSection += `\n\nPending Tasks for this case:`;
            for (const t of caseTasks) {
              caseSection += `\n- Task: ${t.title} | Priority: ${t.priority} | Due: ${t.dueDate || 'N/A'} | Status: ${t.status}`;
              sources.push({
                type: 'task',
                id: t.id,
                label: `Task: ${t.title}`,
                route: `/tasks`
              });
            }
          }
        }

        // Documents for this case
        if (hasPermission('documents.view')) {
          const caseDocs = db.select().from(documents).where(eq(documents.caseId, c.id)).limit(4).all();
          if (caseDocs.length > 0) {
            caseSection += `\n\nAssociated Documents:`;
            for (const doc of caseDocs) {
              caseSection += `\n- ${doc.name} (Type: ${doc.documentType}, Version: ${doc.versionNumber})`;
              sources.push({
                type: 'document',
                id: doc.id,
                label: `Document: ${doc.name}`,
                route: `/documents`
              });

              // Include small OCR snippet if available
              const pages = db.select().from(documentPages).where(eq(documentPages.documentId, doc.id)).limit(2).all();
              if (pages.length > 0) {
                const text = pages.map(p => p.textContent || '').join(' ').substring(0, 500).replace(/\n+/g, ' ');
                if (text.trim().length > 0) {
                  caseSection += `\n  Extracted text sample: "${text}..."`;
                }
              }
            }
          }
        }

        contextSections.push(caseSection);
      }
    }

    // 2. SPECIFIC CLIENT CONTEXT
    if (contextData?.clientId && hasPermission('clients.view')) {
      const clientRecords = db.select().from(clients).where(eq(clients.id, contextData.clientId)).all();
      if (clientRecords.length > 0) {
        const cl = clientRecords[0];
        sources.push({
          type: 'client',
          id: cl.id,
          label: `Client: ${cl.name}`,
          route: `/clients/${cl.id}`
        });

        let clientSection = `[TARGET CLIENT RECORD]\nName: ${cl.name}\nType: ${cl.type}\nEmail: ${cl.email || 'N/A'}\nPhone: ${cl.phone || 'N/A'}\nAddress: ${cl.address || 'N/A'}\nStatus: ${cl.status || 'active'}`;

        if (hasPermission('cases.view')) {
          const clientCases = db.select().from(cases).where(eq(cases.clientId, cl.id)).limit(5).all();
          if (clientCases.length > 0) {
            clientSection += `\n\nClient Cases:`;
            for (const cc of clientCases) {
              clientSection += `\n- ${cc.caseNumber}: ${cc.title} (Status: ${cc.status})`;
              sources.push({
                type: 'case',
                id: cc.id,
                label: `Case: ${cc.caseNumber}`,
                route: `/cases/${cc.id}`
              });
            }
          }
        }

        contextSections.push(clientSection);
      }
    }

    // 3. INTENT-BASED GENERAL CONTEXT RETRIEVAL
    // A. Hearings Query Intent
    const asksAboutHearings = lowerPrompt.includes('hearing') || lowerPrompt.includes('court') || 
      lowerPrompt.includes('calendar') || lowerPrompt.includes('schedule') || lowerPrompt.includes('tomorrow');

    if (asksAboutHearings && hasPermission('hearings.view')) {
      const upcomingHearings = db.select({
        id: hearings.id,
        hearingDate: hearings.hearingDate,
        hearingTime: hearings.hearingTime,
        court: hearings.court,
        purpose: hearings.purpose,
        status: hearings.status,
        caseId: hearings.caseId,
      }).from(hearings)
        .where(gte(hearings.hearingDate, today))
        .orderBy(asc(hearings.hearingDate))
        .limit(8)
        .all();

      if (upcomingHearings.length > 0) {
        let hSection = `[UPCOMING HEARINGS SCHEDULE (From ${today})]:`;
        for (const h of upcomingHearings) {
          let caseTitle = '';
          if (h.caseId) {
            const cr = db.select({ title: cases.title, caseNumber: cases.caseNumber }).from(cases).where(eq(cases.id, h.caseId)).all();
            if (cr.length > 0) caseTitle = ` (Case: ${cr[0].caseNumber} - ${cr[0].title})`;
          }
          hSection += `\n• ${h.hearingDate} ${h.hearingTime || ''} | Court: ${h.court || 'N/A'} | Purpose: ${h.purpose || 'Hearing'} | Status: ${h.status}${caseTitle}`;
          sources.push({
            type: 'hearing',
            id: h.id,
            label: `Hearing on ${h.hearingDate}`,
            route: `/hearings`
          });
        }
        contextSections.push(hSection);
      } else {
        contextSections.push(`[HEARINGS]: No upcoming hearings found in LexPro on or after ${today}.`);
      }
    }

    // B. Tasks Query Intent
    const asksAboutTasks = lowerPrompt.includes('task') || lowerPrompt.includes('todo') || 
      lowerPrompt.includes('deadline') || lowerPrompt.includes('overdue');

    if (asksAboutTasks && hasPermission('tasks.view')) {
      const pendingTasks = db.select().from(tasks)
        .where(ne(tasks.status, 'completed'))
        .orderBy(asc(tasks.dueDate))
        .limit(8)
        .all();

      if (pendingTasks.length > 0) {
        let tSection = `[ACTIVE & PENDING TASKS]:`;
        for (const t of pendingTasks) {
          const isOverdue = t.dueDate && t.dueDate < today ? ' [OVERDUE]' : '';
          tSection += `\n• Task: ${t.title} | Priority: ${t.priority} | Due: ${t.dueDate || 'No deadline'} | Status: ${t.status}${isOverdue}`;
          sources.push({
            type: 'task',
            id: t.id,
            label: `Task: ${t.title}`,
            route: `/tasks`
          });
        }
        contextSections.push(tSection);
      } else {
        contextSections.push(`[TASKS]: No pending or overdue tasks found in LexPro.`);
      }
    }

    // C. Cases Summary Intent
    const asksAboutCases = (lowerPrompt.includes('active case') || lowerPrompt.includes('my cases') || 
      lowerPrompt.includes('summarize cases') || lowerPrompt.includes('all cases') || lowerPrompt.includes('case list')) && 
      !contextData?.caseId;

    if (asksAboutCases && hasPermission('cases.view')) {
      const activeCases = db.select().from(cases)
        .where(ne(cases.status, 'closed'))
        .limit(8)
        .all();

      if (activeCases.length > 0) {
        let cSection = `[ACTIVE PRACTICE CASES (Sample of ${activeCases.length})]:`;
        for (const ac of activeCases) {
          cSection += `\n• ${ac.caseNumber}: ${ac.title} | Type: ${ac.caseType} | Court: ${ac.court || 'N/A'} | Status: ${ac.status}`;
          sources.push({
            type: 'case',
            id: ac.id,
            label: `Case: ${ac.caseNumber}`,
            route: `/cases/${ac.id}`
          });
        }
        contextSections.push(cSection);
      }
    }

    // D. Finance Query Intent
    const asksAboutFinance = lowerPrompt.includes('invoice') || lowerPrompt.includes('fee') || 
      lowerPrompt.includes('finance') || lowerPrompt.includes('payment') || lowerPrompt.includes('balance') || 
      lowerPrompt.includes('outstanding') || lowerPrompt.includes('revenue');

    if (asksAboutFinance) {
      if (hasPermission('finance.view')) {
        const invList = db.select().from(invoices).all();
        const totalBilled = invList.reduce((sum, inv) => sum + (inv.total || 0), 0) / 100;
        const totalCollected = invList.reduce((sum, inv) => sum + (inv.amountPaid || 0), 0) / 100;
        const totalOutstanding = invList.reduce((sum, inv) => sum + (inv.balanceDue || 0), 0) / 100;

        const overdueInvoices = invList.filter(inv => inv.balanceDue > 0 && inv.dueDate < today).slice(0, 5);

        let fSection = `[FINANCIAL METRICS (Authoritative from LexPro Finance)]:
Total Invoiced: PKR ${totalBilled.toLocaleString()}
Total Collected: PKR ${totalCollected.toLocaleString()}
Current Outstanding Balance: PKR ${totalOutstanding.toLocaleString()}
Unpaid / Overdue Invoices Count: ${invList.filter(i => i.balanceDue > 0).length}`;

        if (overdueInvoices.length > 0) {
          fSection += `\n\nRecent Overdue Invoices:`;
          for (const ov of overdueInvoices) {
            fSection += `\n• Invoice #${ov.invoiceNumber} | Due: ${ov.dueDate} | Balance Due: PKR ${(ov.balanceDue / 100).toLocaleString()} | Status: ${ov.status}`;
          }
        }

        contextSections.push(fSection);
      } else {
        contextSections.push(`[SECURITY NOTICE]: Financial data requested, but user session lacks 'finance.view' permission. No financial data was retrieved.`);
      }
    }

    // Combine and enforce deterministic size bound
    let contextText = contextSections.join('\n\n');
    if (contextText.length > 10000) {
      contextText = contextText.substring(0, 10000) + '\n... [Context truncated to stay within token budget]';
    }

    // De-duplicate sources
    const uniqueSources: SourceReference[] = [];
    const seen = new Set<string>();
    for (const s of sources) {
      const key = `${s.type}:${s.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueSources.push(s);
      }
    }

    return {
      contextText,
      sources: uniqueSources
    };
  }
}
