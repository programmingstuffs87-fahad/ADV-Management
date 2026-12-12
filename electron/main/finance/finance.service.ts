import { financeRepository } from './finance.repository';
import { authService } from '../auth/service';
import fs from 'fs';
import path from 'path';
import { getUserDataPath } from '../db/index';
import { db } from '../db/index';
import { clients } from '../db/schema';
import { eq } from 'drizzle-orm';

import { getElectron } from '../electron-compat';
import { notificationRepository } from '../notifications/notification.repository';

export const financeService = {
  // INVOICES
  async createInvoice(data: any) {
    const userId = authService.requireAuth('finance.create');
    return financeRepository.createInvoice(data, userId);
  },

  async updateInvoiceStatus(id: string, newStatus: string) {
    const userId = authService.requireAuth('finance.create');
    return financeRepository.updateInvoiceStatus(id, newStatus, userId);
  },

  async getInvoice(id: string) {
    authService.requireAuth('finance.view');
    return financeRepository.getInvoice(id);
  },
  
  async listInvoices(filter: any) {
    authService.requireAuth('finance.view');
    return financeRepository.listInvoices(filter || {});
  },

  // PAYMENTS
  async createPayment(data: any) {
    const userId = authService.requireAuth('finance.create');
    const payment = await financeRepository.createPayment(data, userId);

    if (payment && payment.invoiceId) {
      const invoice = await financeRepository.getInvoice(payment.invoiceId);
      if (invoice && invoice.createdById && invoice.createdById !== userId) {
        await notificationRepository.create({
          userId: invoice.createdById,
          type: 'finance',
          title: 'Payment Received',
          message: `A payment was received for invoice ${invoice.invoiceNumber}`,
          linkPage: 'finance',
          linkId: payment.id
        });
      }
    }

    return payment;
  },

  async getPayment(id: string) {
    authService.requireAuth('finance.view');
    return financeRepository.getPayment(id);
  },

  async listPayments(filter: any) {
    authService.requireAuth('finance.view');
    return financeRepository.listPayments(filter || {});
  },

  // EXPENSES
  async createExpense(data: any) {
    const userId = authService.requireAuth('finance.create');
    return financeRepository.createExpense(data, userId);
  },

  async getExpense(id: string) {
    authService.requireAuth('finance.view');
    return financeRepository.getExpense(id);
  },

  async listExpenses(filter: any) {
    authService.requireAuth('finance.view');
    return financeRepository.listExpenses(filter || {});
  },

  // CASE FINANCIALS
  async getCaseFinancials(caseId: string) {
    authService.requireAuth('finance.view');
    return financeRepository.getCaseFinancialSummary(caseId);
  },

  // CLIENT FINANCIALS
  async getClientFinancials(clientId: string) {
    authService.requireAuth('finance.view');
    return financeRepository.getClientFinancialSummary(clientId);
  },

  // DASHBOARD
  async getDashboardSummary() {
    authService.requireAuth('finance.view');
    return financeRepository.getDashboardSummary();
  },
  
  // GENERATE RECEIPT
  async generateReceipt(paymentId: string, customDestination?: string) {
    authService.requireAuth('finance.view');
    const payment = await financeRepository.getPayment(paymentId);
    if (!payment) throw new Error('Payment not found');
    
    const html = `
      <html>
      <head><title>Receipt ${paymentId}</title></head>
      <body>
        <h1>Receipt</h1>
        <p><strong>Payment ID:</strong> ${paymentId}</p>
        <p><strong>Amount:</strong> ${payment.amount}</p>
        <p><strong>Date:</strong> ${payment.paymentDate}</p>
        <p><strong>Method:</strong> ${payment.method}</p>
        <p><strong>Status:</strong> ${payment.status}</p>
      </body>
      </html>
    `;
    
    const electron = getElectron();
    let filePath = customDestination;
    if (!filePath) {
      if (electron?.dialog) {
        const { canceled, filePath: p } = await electron.dialog.showSaveDialog({
          title: 'Save Receipt',
          defaultPath: `receipt-${paymentId}.pdf`,
          filters: [{ name: 'PDF', extensions: ['pdf'] }]
        });
        if (canceled || !p) return null;
        filePath = p;
      } else {
        const dir = path.join(getUserDataPath(), 'receipts');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        filePath = path.join(dir, `receipt-${paymentId}.html`);
      }
    }

    if (electron?.BrowserWindow) {
      const win = new electron.BrowserWindow({ show: false });
      await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
      const pdf = await win.webContents.printToPDF({});
      fs.writeFileSync(filePath as string, pdf);
      win.destroy();
      if (electron.shell) await electron.shell.openPath(filePath as string);
    } else {
      fs.writeFileSync(filePath as string, html, 'utf-8');
    }

    return filePath;
  },

  // GENERATE INVOICE PDF
  async generateInvoiceDocument(invoiceId: string, customDestination?: string) {
    authService.requireAuth('finance.view');
    const invoice = await financeRepository.getInvoice(invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    const client = db.select().from(clients).where(eq(clients.id, invoice.clientId)).get();
    
    const html = `
      <html>
      <head><title>Invoice ${invoice.invoiceNumber}</title></head>
      <body>
        <h1>Invoice ${invoice.invoiceNumber}</h1>
        <h2>Client: ${client ? client.name : 'Unknown'}</h2>
        <p><strong>Issue Date:</strong> ${invoice.issueDate}</p>
        <p><strong>Due Date:</strong> ${invoice.dueDate}</p>
        <p><strong>Status:</strong> ${invoice.status}</p>
        <hr/>
        <h3>Items</h3>
        <ul>
          ${invoice.items.map((i: any) => `<li>${i.description} - ${i.quantity} x ${i.unitPrice} = ${i.lineTotal}</li>`).join('')}
        </ul>
        <hr/>
        <p><strong>Total:</strong> ${invoice.total}</p>
        <p><strong>Amount Paid:</strong> ${invoice.amountPaid}</p>
        <p><strong>Balance Due:</strong> ${invoice.balanceDue}</p>
      </body>
      </html>
    `;
    
    const electron = getElectron();
    let filePath = customDestination;
    if (!filePath) {
      if (electron?.dialog) {
        const { canceled, filePath: p } = await electron.dialog.showSaveDialog({
          title: 'Save Invoice',
          defaultPath: `invoice-${invoice.invoiceNumber}.pdf`,
          filters: [{ name: 'PDF', extensions: ['pdf'] }]
        });
        if (canceled || !p) return null;
        filePath = p;
      } else {
        const dir = path.join(getUserDataPath(), 'invoices');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        filePath = path.join(dir, `invoice-${invoice.invoiceNumber}.html`);
      }
    }

    if (electron?.BrowserWindow) {
      const win = new electron.BrowserWindow({ show: false });
      await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
      const pdf = await win.webContents.printToPDF({});
      fs.writeFileSync(filePath as string, pdf);
      win.destroy();
      if (electron.shell) await electron.shell.openPath(filePath as string);
    } else {
      fs.writeFileSync(filePath as string, html, 'utf-8');
    }

    return filePath;
  }
};
