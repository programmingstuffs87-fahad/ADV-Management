import { Router } from 'express';
import { reportsService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const reportsRouter = Router();

reportsRouter.post('/data', asyncHandler(async (req: any, res: any) => {
  const { category, reportName, filters } = req.body;
  const data = await reportsService.getReportData(category, reportName, filters || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

reportsRouter.get('/data', asyncHandler(async (req: any, res: any) => {
  const { category, reportName, ...filters } = req.query;
  const data = await reportsService.getReportData(category as string, reportName as string, filters || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

reportsRouter.post('/export', asyncHandler(async (req: any, res: any) => {
  const { category, reportName, format, filters, customDestination } = req.body;
  const filePath = await reportsService.exportReport(category, reportName, format, filters || {}, customDestination);
  res.json({ success: true, data: { filePath } });
}));


