import { db } from '../db';
import { cases, clients, hearings, tasks, payments, expenses, auditLogs, invoices, documents } from '../db/schema';
import { eq, sql, desc, and, lt } from 'drizzle-orm';
import { authService } from '../auth/service';

export const dashboardService = {
  async getSummary() {
    authService.requireAuth();

    const todayDate = new Date();
    const today = new Date(todayDate.getTime() - todayDate.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    const firstDayOfMonth = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1).toISOString().split('T')[0];

    // Stats
    const activeClients = (await db.select({ count: sql<number>`count(*)` }).from(clients).where(eq(clients.status, 'active')))[0]?.count || 0;
    const activeCases = (await db.select({ count: sql<number>`count(*)` }).from(cases).where(eq(cases.status, 'active')))[0]?.count || 0;
    
    const newClientsThisMonth = (await db.select({ count: sql<number>`count(*)` }).from(clients).where(sql`${clients.createdAt} >= ${firstDayOfMonth}`))[0]?.count || 0;
    const newCasesThisMonth = (await db.select({ count: sql<number>`count(*)` }).from(cases).where(sql`${cases.createdAt} >= ${firstDayOfMonth}`))[0]?.count || 0;

    const tasksDueToday = (await db.select({ count: sql<number>`count(*)` }).from(tasks).where(eq(tasks.dueDate, today)))[0]?.count || 0;
    const overdueTasks = (await db.select({ count: sql<number>`count(*)` }).from(tasks).where(and(sql`${tasks.dueDate} < ${today}`, sql`${tasks.status} NOT IN ('completed', 'cancelled')`)))[0]?.count || 0;
    
    const hearingsTodayList = await db.select({
      id: hearings.id, caseId: hearings.caseId, title: cases.title, time: hearings.hearingTime, court: hearings.court, status: hearings.status
    }).from(hearings).leftJoin(cases, eq(hearings.caseId, cases.id)).where(and(eq(hearings.hearingDate, today), sql`${hearings.status} != 'cancelled'`));
    const hearingsTodayCount = hearingsTodayList.length;

    const nextWeekDate = new Date(todayDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    const nextWeek = new Date(nextWeekDate.getTime() - nextWeekDate.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    
    const upcomingHearingsList = await db.select({
      id: hearings.id, caseId: hearings.caseId, title: cases.title, time: hearings.hearingTime, date: hearings.hearingDate, court: hearings.court, status: hearings.status
    }).from(hearings).leftJoin(cases, eq(hearings.caseId, cases.id)).where(and(sql`${hearings.hearingDate} > ${today}`, sql`${hearings.hearingDate} <= ${nextWeek}`, sql`${hearings.status} != 'cancelled'`)).orderBy(hearings.hearingDate);

    const outstandingFees = (await db.select({ total: sql<number>`sum(balance_due)` }).from(invoices).where(sql`${invoices.status} NOT IN ('paid', 'void', 'cancelled')`))[0]?.total || 0;
    const collectedFees = (await db.select({ total: sql<number>`sum(amount)` }).from(payments))[0]?.total || 0;
    const totalExpenses = (await db.select({ total: sql<number>`sum(amount)` }).from(expenses))[0]?.total || 0;

    // Charts
    const casesByStatus = await db.select({ name: cases.status, value: sql<number>`count(*)` }).from(cases).groupBy(cases.status);
    const tasksByStatus = await db.select({ name: tasks.status, value: sql<number>`count(*)` }).from(tasks).groupBy(tasks.status);
    const recentPayments = await db.select({ date: payments.paymentDate, amount: sql<number>`sum(amount)` }).from(payments).groupBy(payments.paymentDate).orderBy(desc(payments.paymentDate)).limit(7);

    // Unified Feed
    const feed: any[] = [];
    const recentLogs = await db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp)).limit(10);
    const recentHearings = await db.select().from(hearings).orderBy(desc(hearings.createdAt)).limit(10);
    const recentDocs = await db.select().from(documents).orderBy(desc(documents.createdAt)).limit(10);

    recentLogs.forEach(l => feed.push({ id: l.id, type: 'audit', title: l.action, date: l.timestamp }));
    recentHearings.forEach(h => feed.push({ id: h.id, type: 'hearing', title: h.purpose || 'New Hearing', date: h.createdAt }));
    recentDocs.forEach(d => feed.push({ id: d.id, type: 'document', title: d.name, date: d.createdAt }));
    
    feed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const overdueTasksList = await db.select({
      id: tasks.id, title: tasks.title, dueDate: tasks.dueDate, priority: tasks.priority
    }).from(tasks)
      .where(and(sql`${tasks.dueDate} < ${today}`, sql`${tasks.status} NOT IN ('completed', 'cancelled')`));

    const overdueInvoicesList = await db.select({
      id: invoices.id, invoiceNumber: invoices.invoiceNumber, balanceDue: invoices.balanceDue, dueDate: invoices.dueDate, clientId: clients.id, clientName: clients.name
    }).from(invoices).leftJoin(clients, eq(invoices.clientId, clients.id))
      .where(and(sql`${invoices.dueDate} < ${today}`, sql`${invoices.status} NOT IN ('paid', 'void', 'cancelled')`));

    return {
      activeClients,
      activeCases,
      newClientsThisMonth,
      newCasesThisMonth,
      tasksDueToday,
      overdueTasks,
      overdueTasksList,
      hearingsToday: hearingsTodayCount,
      hearingsTodayList,
      upcomingHearingsList,
      outstandingFees,
      collectedFees,
      totalExpenses,
      overdueInvoicesList,
      charts: {
        casesByStatus,
        tasksByStatus,
        recentPayments
      },
      activityFeed: feed.slice(0, 20)
    };
  },
  async getMetrics() {
    return this.getSummary();
  }
};

