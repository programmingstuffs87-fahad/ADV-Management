import { eq, desc, and, or, like, sql } from 'drizzle-orm';
import { db } from '../db';
import { payments, expenses, cases, clients, auditLogs, invoices, invoiceItems, adjustments } from '../db/schema';
import crypto from 'node:crypto';

export const financeRepository = {
  // INVOICES
  async createInvoice(data: any, userId: string) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    let subtotal = 0;
    
    // Calculate subtotal from items
    const items = data.items || [];
    for (const item of items) {
      // Ensure integer calculation
      subtotal += Math.round((Number(item.quantity) || 1) * (Number(item.unitPrice) || 0));
    }
    
    const discount = Math.round(Number(data.discount) || 0);
    const tax = Math.round(Number(data.tax) || 0);
    const total = subtotal - discount + tax;
    
    
    // Relational Check
    if (data.caseId && data.clientId) {
      const caseRec = db.select().from(cases).where(eq(cases.id, data.caseId)).get();
      if (caseRec && caseRec.clientId !== data.clientId) {
        throw new Error('Cross-client leakage: Case does not belong to the specified client');
      }
    }
    db.transaction((tx) => {
      tx.insert(invoices).values({
        id,
        clientId: data.clientId,
        caseId: data.caseId,
        invoiceNumber: data.invoiceNumber || `INV-${Date.now()}`,
        issueDate: data.issueDate || now.split('T')[0],
        dueDate: data.dueDate,
        status: data.status || 'draft',
        subtotal,
        discount,
        tax,
        total,
        amountPaid: 0,
        balanceDue: total,
        notes: data.notes,
        createdById: userId,
        createdAt: now,
        updatedAt: now
      }).run();

      for (const item of items) {
        tx.insert(invoiceItems).values({
          id: crypto.randomUUID(),
          invoiceId: id,
          description: item.description,
          quantity: Number(item.quantity) || 1,
          unitPrice: Math.round(Number(item.unitPrice) || 0),
          lineTotal: Math.round((Number(item.quantity) || 1) * (Number(item.unitPrice) || 0)),
          category: item.category,
          createdAt: now
        }).run();
      }

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'create',
        entityType: 'invoice',
        entityId: id,
        timestamp: now,
      }).run();
    });
    
    return this.getInvoice(id);
  },

  async updateInvoiceStatus(id: string, newStatus: string, userId: string) {
    const inv = db.select().from(invoices).where(eq(invoices.id, id)).get();
    if (!inv) throw new Error('Invoice not found');

    if (newStatus === 'paid' && inv.balanceDue > 0) {
      throw new Error('Cannot mark as paid while balance is due');
    }

    
    db.transaction((tx) => {
      tx.update(invoices).set({
        status: newStatus as any,
        updatedAt: new Date().toISOString()
      }).where(eq(invoices.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'update_status',
        entityType: 'invoice',
        entityId: id,
        timestamp: new Date().toISOString(),
        metadata: JSON.stringify({ previous: inv.status, new: newStatus })
      }).run();
    });

    return this.getInvoice(id);
  },

  async getInvoice(id: string) {
    const inv = db.select().from(invoices).where(eq(invoices.id, id)).get();
    if (!inv) return null;
    const items = db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id)).all();
    return { ...inv, items };
  },

  async listInvoices(filter: any) {
    const limit = filter.limit ? parseInt(filter.limit) : 20;
    const page = filter.page ? parseInt(filter.page) : 1;
    const offset = filter.offset ? parseInt(filter.offset) : (page - 1) * limit;

    const conditions = [];
    if (filter.caseId) conditions.push(eq(invoices.caseId, filter.caseId));
    if (filter.clientId) conditions.push(eq(invoices.clientId, filter.clientId));
    if (filter.status) conditions.push(eq(invoices.status, filter.status));

    if (filter.search) {
      conditions.push(
        or(
          like(invoices.invoiceNumber, `%${filter.search}%`),
          like(clients.name, `%${filter.search}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const query = db.select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      clientId: invoices.clientId,
      clientName: clients.name,
      issueDate: invoices.issueDate,
      dueDate: invoices.dueDate,
      status: invoices.status,
      total: invoices.total,
      balanceDue: invoices.balanceDue,
      createdAt: invoices.createdAt
    })
    .from(invoices)
    .leftJoin(clients, eq(invoices.clientId, clients.id))
    .where(whereClause);
    
    const rows = query.all();
    const total = rows.length;
    
    const data = db.select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      clientId: invoices.clientId,
      clientName: clients.name,
      issueDate: invoices.issueDate,
      dueDate: invoices.dueDate,
      status: invoices.status,
      total: invoices.total,
      balanceDue: invoices.balanceDue,
      createdAt: invoices.createdAt
    })
    .from(invoices)
    .leftJoin(clients, eq(invoices.clientId, clients.id))
    .where(whereClause)
    .orderBy(desc(invoices.createdAt))
    .limit(Number(limit) || 50)
    .offset(Number(offset) || 0)
    .all();

    return { 
      data, 
      total, 
      page, 
      pageSize: limit, 
      totalPages: Math.ceil(total / limit) 
    };
  },

  // PAYMENTS
  async createPayment(data: any, userId: string) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const amount = Math.round(Number(data.amount)) || 0;
    
    
    // Relational Check
    if (data.caseId && data.clientId) {
      const caseRec = db.select().from(cases).where(eq(cases.id, data.caseId)).get();
      if (caseRec && caseRec.clientId !== data.clientId) {
        throw new Error('Cross-client leakage: Case does not belong to the specified client');
      }
    }
    db.transaction((tx) => {
      let inv: any = null;
      if (data.invoiceId) {
        inv = tx.select().from(invoices).where(eq(invoices.id, data.invoiceId)).get();
        if (!inv) throw new Error('Invoice not found');
        
        if (amount > inv.balanceDue && !data.allowOverpayment) {
          throw new Error('Payment amount cannot exceed balance due');
        }
      }

      tx.insert(payments).values({
        id,
        invoiceId: data.invoiceId,
        clientId: data.clientId || (inv ? inv.clientId : null),
        caseId: data.caseId || (inv ? inv.caseId : null),
        amount,
        paymentDate: data.paymentDate || now.split('T')[0],
        method: data.method,
        status: data.status || 'completed',
        notes: data.notes,
        referenceNumber: data.referenceNumber,
        createdById: userId,
        createdAt: now,
        updatedAt: now
      }).run();

      if (inv) {
        const newAmountPaid = inv.amountPaid + amount;
        const newBalanceDue = Math.max(0, inv.total - newAmountPaid);
        let newStatus = inv.status;
        if (newBalanceDue === 0) newStatus = 'paid';
        else if (newAmountPaid > 0) newStatus = 'partially-paid';
        
        tx.update(invoices).set({
          amountPaid: newAmountPaid,
          balanceDue: newBalanceDue,
          status: newStatus as any,
          updatedAt: now
        }).where(eq(invoices.id, data.invoiceId)).run();
      }

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'create',
        entityType: 'payment',
        entityId: id,
        timestamp: now,
      }).run();
    });
    
    return this.getPayment(id);
  },

  async getPayment(id: string) {
    const p = db.select().from(payments).where(eq(payments.id, id)).get();
    return p;
  },
  
  async listPayments(filter: any) {
    const limit = filter.limit ? parseInt(filter.limit) : 20;
    const page = filter.page ? parseInt(filter.page) : 1;
    const offset = filter.offset ? parseInt(filter.offset) : (page - 1) * limit;

    const conditions = [];
    if (filter.caseId) conditions.push(eq(payments.caseId, filter.caseId));
    if (filter.clientId) conditions.push(eq(payments.clientId, filter.clientId));
    
    if (filter.search) {
      conditions.push(
        or(
          like(payments.referenceNumber, `%${filter.search}%`),
          like(clients.name, `%${filter.search}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const query = db.select({ id: payments.id })
      .from(payments)
      .leftJoin(clients, eq(payments.clientId, clients.id))
      .where(whereClause);
      
    const rows = query.all();
    const total = rows.length;
    
    const data = db.select({
      id: payments.id,
      invoiceId: payments.invoiceId,
      clientId: payments.clientId,
      clientName: clients.name,
      amount: payments.amount,
      paymentDate: payments.paymentDate,
      method: payments.method,
      status: payments.status,
      referenceNumber: payments.referenceNumber,
    })
    .from(payments)
    .leftJoin(clients, eq(payments.clientId, clients.id))
    .where(whereClause)
    .orderBy(desc(payments.paymentDate))
    .limit(Number(limit) || 50)
    .offset(Number(offset) || 0)
    .all();
    
    return { 
      data, 
      total, 
      page, 
      pageSize: limit, 
      totalPages: Math.ceil(total / limit) 
    };
  },

  // EXPENSES
  async createExpense(data: any, userId: string) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    
    // Relational Check
    if (data.caseId && data.clientId) {
      const caseRec = db.select().from(cases).where(eq(cases.id, data.caseId)).get();
      if (caseRec && caseRec.clientId !== data.clientId) {
        throw new Error('Cross-client leakage: Case does not belong to the specified client');
      }
    }
    db.transaction((tx) => {
      tx.insert(expenses).values({
        id,
        category: data.category,
        amount: Math.round(Number(data.amount)) || 0,
        date: data.date || now.split('T')[0],
        description: data.description,
        caseId: data.caseId,
        clientId: data.clientId,
        paymentMethod: data.paymentMethod,
        referenceNumber: data.referenceNumber,
        notes: data.notes,
        createdById: userId,
        createdAt: now,
        updatedAt: now
      }).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'create',
        entityType: 'expense',
        entityId: id,
        timestamp: now,
      }).run();
    });
    return this.getExpense(id);
  },

  async getExpense(id: string) {
    return db.select().from(expenses).where(eq(expenses.id, id)).get();
  },
  
  async listExpenses(filter: any) {
    const limit = filter.limit ? parseInt(filter.limit) : 20;
    const page = filter.page ? parseInt(filter.page) : 1;
    const offset = filter.offset ? parseInt(filter.offset) : (page - 1) * limit;

    const conditions = [];
    if (filter.caseId) conditions.push(eq(expenses.caseId, filter.caseId));
    if (filter.clientId) conditions.push(eq(expenses.clientId, filter.clientId));
    
    if (filter.search) {
      conditions.push(
        or(
          like(expenses.description, `%${filter.search}%`),
          like(clients.name, `%${filter.search}%`)
        )
      );
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const query = db.select({ id: expenses.id })
      .from(expenses)
      .leftJoin(clients, eq(expenses.clientId, clients.id))
      .where(whereClause);
      
    const rows = query.all();
    const total = rows.length;
    
    const data = db.select({
      id: expenses.id,
      category: expenses.category,
      amount: expenses.amount,
      date: expenses.date,
      description: expenses.description,
      clientName: clients.name,
      paymentMethod: expenses.paymentMethod
    })
    .from(expenses)
    .leftJoin(clients, eq(expenses.clientId, clients.id))
    .where(whereClause)
    .orderBy(desc(expenses.date))
    .limit(Number(limit) || 50)
    .offset(Number(offset) || 0)
    .all();

    return { 
      data, 
      total, 
      page, 
      pageSize: limit, 
      totalPages: Math.ceil(total / limit) 
    };
  },

  // DASHBOARD SUMMARY
  async getDashboardSummary() {
    const allPayments = db.select({ amount: payments.amount, status: payments.status }).from(payments).all();
    const allInvoices = db.select({ balanceDue: invoices.balanceDue, status: invoices.status }).from(invoices).all();
    const allExpenses = db.select({ amount: expenses.amount }).from(expenses).all();
    
    let totalCollected = 0;
    for (const p of allPayments) {
      if (p.status === 'completed') totalCollected += p.amount;
    }
    
    let outstandingFees = 0;
    let overdueFees = 0;
    for (const inv of allInvoices) {
      if (inv.status !== 'cancelled' && inv.status !== 'void') {
        outstandingFees += inv.balanceDue;
        if (inv.status === 'overdue') overdueFees += inv.balanceDue;
      }
    }
    
    let totalExpenses = 0;
    for (const exp of allExpenses) {
      totalExpenses += exp.amount;
    }
    
    return {
      totalCollected,
      outstandingFees,
      overdueFees,
      totalExpenses,
      netIncome: totalCollected - totalExpenses
    };
  },

  // CASE FINANCIALS
  async getCaseFinancialSummary(caseId: string) {
    const caseInvoices = db.select().from(invoices).where(eq(invoices.caseId, caseId)).all();
    let totalBilled = 0;
    let totalPaid = 0;
    let balance = 0;
    
    for (const inv of caseInvoices) {
      totalBilled += inv.total;
      totalPaid += inv.amountPaid;
      balance += inv.balanceDue;
    }
    
    const caseExpenses = db.select().from(expenses).where(eq(expenses.caseId, caseId)).all();
    let expensesTotal = 0;
    for (const exp of caseExpenses) {
      expensesTotal += exp.amount;
    }
    
    return {
      totalBilled,
      totalPaid,
      balance,
      expensesTotal
    };
  },

  // CLIENT FINANCIALS
  async getClientFinancialSummary(clientId: string) {
    const clientInvoices = db.select().from(invoices).where(eq(invoices.clientId, clientId)).all();
    let totalBilled = 0;
    let totalPaid = 0;
    let balance = 0;
    
    for (const inv of clientInvoices) {
      totalBilled += inv.total;
      totalPaid += inv.amountPaid;
      balance += inv.balanceDue;
    }
    
    return {
      totalBilled,
      totalPaid,
      balance
    };
  }
};
