import { db } from '../db';
import { hearings, tasks, invoices, cases, users } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { notificationRepository } from './notification.repository';

export const notificationEngine = {
  async processRules() {
    try {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const adminUsers = db.select({ id: users.id }).from(users).all();

      // 1. Hearings Today
      const todayHearings = db.select({ 
        id: hearings.id, 
        caseId: hearings.caseId, 
        title: cases.title, 
        time: hearings.hearingTime,
        assignedTo: hearings.responsibleAdvocateId
      })
      .from(hearings)
      .leftJoin(cases, eq(hearings.caseId, cases.id))
      .where(eq(hearings.hearingDate, today)).all();

      for (const h of todayHearings) {
        const targetUsers = h.assignedTo ? [h.assignedTo] : adminUsers.map(u => u.id);
        for (const uid of targetUsers) {
          const deduplicationKey = `hearing_today_${h.id}_${today}_${uid}`;
          await notificationRepository.create({
            userId: uid,
            type: 'hearing',
            title: 'Hearing Today',
            message: `Hearing "${h.title || 'Unknown Case'}" is scheduled for today at ${h.time || 'TBD'}.`,
            linkPage: 'hearings',
            linkId: h.id,
            severity: 'high',
            deduplicationKey
          });
        }
      }

      // 2. Tasks Due Today and Overdue
      const pendingTasks = db.select({ 
        id: tasks.id, 
        title: tasks.title, 
        assignedTo: tasks.assignedUserId,
        dueDate: tasks.dueDate
      })
      .from(tasks)
      .where(
        and(
          sql`${tasks.dueDate} IS NOT NULL`,
          sql`${tasks.status} IN ('todo', 'pending', 'in_progress', 'in-progress')`
        )
      ).all();

      for (const t of pendingTasks) {
        if (!t.dueDate) continue;
        const targetUsers = t.assignedTo ? [t.assignedTo] : adminUsers.map(u => u.id);
        
        let type = '';
        let title = '';
        let severity: 'low' | 'medium' | 'high' = 'medium';
        let dedup = '';
        
        if (t.dueDate === today) {
          type = 'deadline';
          title = 'Task Due Today';
          severity = 'high';
          dedup = `task_today_${t.id}_${today}`;
        } else if (t.dueDate < today) {
          type = 'deadline';
          title = 'Task Overdue';
          severity = 'high';
          dedup = `task_overdue_${t.id}_${today}`;
        } else {
          continue;
        }

        for (const uid of targetUsers) {
          await notificationRepository.create({
            userId: uid,
            type,
            title,
            message: `Task "${t.title}" is ${title.toLowerCase()}.`,
            linkPage: 'tasks',
            severity,
            deduplicationKey: `${dedup}_${uid}`
          });
        }
      }

      // 3. Overdue Invoices
      const overdueInvoices = db.select({ 
        id: invoices.id, 
        amount: invoices.balanceDue, 
        client: invoices.clientId,
        createdById: invoices.createdById
      })
      .from(invoices)
      .where(
        and(
          sql`${invoices.status} NOT IN ('paid', 'void', 'cancelled')`, 
          sql`${invoices.dueDate} < ${today}`
        )
      ).all();

      for (const inv of overdueInvoices) {
        const targetUsers = inv.createdById ? [inv.createdById] : adminUsers.map(u => u.id);
        for (const uid of targetUsers) {
          const deduplicationKey = `invoice_overdue_${inv.id}_${today}_${uid}`;
          await notificationRepository.create({
            userId: uid,
            type: 'payment',
            title: 'Overdue Invoice',
            message: `Invoice for PKR ${inv.amount / 100} is overdue.`,
            linkPage: 'finance',
            severity: 'high',
            deduplicationKey
          });
        }
      }

    } catch (error) {
      console.error('Error in Notification Engine processRules:', error);
    }
  }
};
