// @ts-nocheck
import { Router } from 'express';
import { clientService } from '../services/index.js';
import { asyncHandler } from './helper.js';

export const clientsRouter = Router();

clientsRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.list(req.query || {});
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.get('/stats', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.getStats();
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.post('/check-duplicates', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.checkDuplicates(req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.getById(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.create(req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.put('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.update(req.params.id, req.body);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.post('/:id/archive', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.archive(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.post('/:id/restore', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.restore(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.get('/:id/timeline', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.getTimeline(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.get('/:id/notes', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.listNotes(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.post('/:id/notes', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.addNote(req.params.id, req.body.content);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.put('/notes/:noteId', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.updateNote(req.params.noteId, req.body.content);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.delete('/notes/:noteId', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.deleteNote(req.params.noteId);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

clientsRouter.get('/:id/photo', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.getPhotoAsDataUrl(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));

import multer from 'multer';
const upload = multer({ dest: 'temp-uploads/' });

clientsRouter.post('/:id/photo', upload.single('photo'), asyncHandler(async (req: any, res: any) => {
  if (!req.file) throw new Error('No photo provided');
  const data = await clientService.savePhotoFromPath(req.params.id, req.file.path, req.file.originalname);
  res.json({ success: true, data });
}));

clientsRouter.delete('/:id/photo', asyncHandler(async (req: any, res: any) => {
  const data = await clientService.removePhoto(req.params.id);
  res.json({ success: true, ...(data != null && Array.isArray((data as any).data) ? data : { data }) });
}));
 



