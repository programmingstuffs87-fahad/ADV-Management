import { ipcMain } from 'electron';
import { financeService } from './finance.service';

export function registerFinanceIPC() {
  // INVOICES
  ipcMain.handle('finance:listInvoices', async (_, filter) => {
    try {
      const result = await financeService.listInvoices(filter);
      return { success: true, data: result.data, total: result.total };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
  
  ipcMain.handle('finance:createInvoice', async (_, data) => {
    try {
      const result = await financeService.createInvoice(data);
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('finance:getInvoice', async (_, id) => {
    try {
      const result = await financeService.getInvoice(id);
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  // PAYMENTS
  ipcMain.handle('finance:listPayments', async (_, filter) => {
    try {
      const result = await financeService.listPayments(filter);
      return { success: true, data: result.data, total: result.total };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('finance:createPayment', async (_, data) => {
    try {
      const result = await financeService.createPayment(data);
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  // EXPENSES
  ipcMain.handle('finance:listExpenses', async (_, filter) => {
    try {
      const result = await financeService.listExpenses(filter);
      return { success: true, data: result.data, total: result.total };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('finance:createExpense', async (_, data) => {
    try {
      const result = await financeService.createExpense(data);
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  // FINANCIALS SUMMARY
  ipcMain.handle('finance:getCaseFinancials', async (_, caseId) => {
    try {
      const result = await financeService.getCaseFinancials(caseId);
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('finance:getClientFinancials', async (_, clientId) => {
    try {
      const result = await financeService.getClientFinancials(clientId);
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
  
  // DOCUMENTS
  ipcMain.handle('finance:generateReceipt', async (_, paymentId) => {
    try {
      const result = await financeService.generateReceipt(paymentId);
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
  
  ipcMain.handle('finance:generateInvoicePDF', async (_, invoiceId) => {
    try {
      const result = await financeService.generateInvoiceDocument(invoiceId);
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
}
