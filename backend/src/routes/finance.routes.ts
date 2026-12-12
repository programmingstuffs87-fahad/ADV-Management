import { Router } from 'express';
import { financeService } from '../services/index.js';
import { asyncHandler } from './helper.js';
import { z } from 'zod';

export const financeRouter = Router();

const paginationSchema = z.object({
  limit: z.coerce.number().optional().default(20),
  page: z.coerce.number().optional().default(1),
  offset: z.coerce.number().optional(),
  search: z.string().optional(),
  caseId: z.string().optional(),
  clientId: z.string().optional(),
  status: z.string().optional(),
});

financeRouter.get('/dashboard', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.getDashboardSummary();
  res.json({ success: true, data });
}));

financeRouter.get('/invoices', asyncHandler(async (req: any, res: any) => {
  const filter = paginationSchema.parse(req.query || {});
  const data = await financeService.listInvoices(filter);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.post('/invoices', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.createInvoice(req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.patch('/invoices/:id/status', asyncHandler(async (req: any, res: any) => {
  const { status } = req.body;
  const data = await financeService.updateInvoiceStatus(req.params.id, status);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.get('/invoices/:id', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.getInvoice(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.get('/payments', asyncHandler(async (req: any, res: any) => {
  const filter = paginationSchema.parse(req.query || {});
  const data = await financeService.listPayments(filter);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.post('/payments', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.createPayment(req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.get('/payments/:id', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.getPayment(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.get('/expenses', asyncHandler(async (req: any, res: any) => {
  const filter = paginationSchema.parse(req.query || {});
  const data = await financeService.listExpenses(filter);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.post('/expenses', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.createExpense(req.body);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.get('/case/:caseId', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.getCaseFinancials(req.params.caseId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.get('/client/:clientId', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.getClientFinancials(req.params.clientId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.post('/receipt/:paymentId', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.generateReceipt(req.params.paymentId, req.body?.destinationPath);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

financeRouter.post('/invoice-pdf/:invoiceId', asyncHandler(async (req: any, res: any) => {
  const data = await financeService.generateInvoiceDocument(req.params.invoiceId, req.body?.destinationPath);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


