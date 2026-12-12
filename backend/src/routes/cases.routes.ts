// @ts-nocheck
import { Router } from 'express';
import { caseService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const casesRouter = Router();

casesRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.list(req.query || {});
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.post('/conflict-check', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.conflictCheck(req.body);
  res.json({ success: true, data });
}));
casesRouter.get('/stats', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.getStats();
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.post('/check-duplicates', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.checkDuplicates(req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.getById(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.create(req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.put('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.update(req.params.id, req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.post('/:id/status', asyncHandler(async (req: any, res: any) => {
  const { status, reason } = req.body;
  const data = await caseService.changeStatus(req.params.id, status, reason);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.post('/:id/archive', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.archive(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.post('/:id/restore', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.restore(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.get('/:id/timeline', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.getTimeline(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.get('/:id/notes', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.listNotes(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.post('/:id/notes', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.addNote(req.params.id, req.body.content);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.put('/notes/:noteId', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.updateNote(req.params.noteId, req.body.content);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.delete('/notes/:noteId', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.deleteNote(req.params.noteId);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.get('/:id/parties', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.listParties(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.post('/:id/parties', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.addParty(req.params.id, req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.put('/parties/:partyId', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.updateParty(req.params.partyId, req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

casesRouter.delete('/parties/:partyId', asyncHandler(async (req: any, res: any) => {
  const data = await caseService.deleteParty(req.params.partyId);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));



