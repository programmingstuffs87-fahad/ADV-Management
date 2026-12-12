import { Router } from 'express';
import { ocrService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const ocrRouter = Router();

ocrRouter.post('/process', asyncHandler(async (req: any, res: any) => {
  const { docId, documentId } = req.body;
  const data = await ocrService.processDocument(docId || documentId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

ocrRouter.get('/status/:docId', asyncHandler(async (req: any, res: any) => {
  const data = await ocrService.getJobStatus(req.params.docId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


