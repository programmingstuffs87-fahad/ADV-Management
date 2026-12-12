// @ts-nocheck
import { Router } from 'express';
import { communicationService, templateService, authService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const communicationsRouter = Router();

communicationsRouter.get('/templates', asyncHandler(async (req: any, res: any) => {
  const data = await templateService.listTemplates(req.query || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

communicationsRouter.get('/templates/:id', asyncHandler(async (req: any, res: any) => {
  const data = await templateService.getTemplate(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

communicationsRouter.post('/templates', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await templateService.createTemplate(req.body, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

communicationsRouter.put('/templates/:id', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await templateService.updateTemplate(req.params.id, req.body, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

communicationsRouter.delete('/templates/:id', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await templateService.deleteTemplate(req.params.id, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

communicationsRouter.post('/render-template', asyncHandler(async (req: any, res: any) => {
  const { templateId, context } = req.body;
  const data = await communicationService.renderTemplate(templateId, context || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

communicationsRouter.post('/whatsapp', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await communicationService.openWhatsApp(req.body, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

communicationsRouter.post('/prepare', asyncHandler(async (req: any, res: any) => {
  authService.requireAuth();
  const data = await communicationService.prepareMessage(req.body);
  res.json({ success: true, previewMessage: data });
}));

communicationsRouter.post('/log-whatsapp', asyncHandler(async (req: any, res: any) => {
  const session = authService.requireAuth();
  const userId = session?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await communicationService.logWhatsAppWorkflow(req.body, userId);
  res.json({ success: true, ...data });
}));

communicationsRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await communicationService.listCommunications(req.query || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));



