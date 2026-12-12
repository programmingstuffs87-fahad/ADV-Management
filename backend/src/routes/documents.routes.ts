import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { documentService, authService } from '../services/index.js';
import { documentRepository } from '../../../electron/main/documents/document.repository.js';
import { getUserDataPath } from '../database/index.js';
import { asyncHandler } from './helper.js';
import multer from 'multer';
import os from 'node:os';

const uploadMw = multer({ dest: os.tmpdir() });

export const documentsRouter = Router();

documentsRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const data = await documentRepository.list(req.query || {});
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.get('/integrity/all', asyncHandler(async (req: any, res: any) => {
  const data = await documentService.checkAllIntegrity();
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.get('/:id', asyncHandler(async (req: any, res: any) => {
  const data = await documentRepository.getById(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.get('/:id/file', asyncHandler(async (req: any, res: any) => {
  const doc = await documentRepository.getById(req.params.id);
  if (!doc) {
    return res.status(404).json({ success: false, error: 'Document not found' });
  }
  const fullPath = path.join(getUserDataPath(), 'documents', doc.relativePath);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ success: false, error: 'Physical file not found on disk' });
  }
  res.sendFile(fullPath);
}));

documentsRouter.post('/upload', uploadMw.single('file'), asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const metadata = typeof req.body.metadata === 'string' ? JSON.parse(req.body.metadata) : req.body;
  if (req.file) {
    metadata.filePath = req.file.path;
    metadata.originalFilename = req.file.originalname;
  }
  const data = await documentService.upload(metadata, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.get('/:id/versions', asyncHandler(async (req: any, res: any) => {
  const data = await documentRepository.getVersions(req.params.id);
  res.json({ success: true, data });
}));

documentsRouter.post('/:id/versions', uploadMw.single('file'), asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const filePath = req.file ? req.file.path : req.body?.filePath;
  const data = await documentService.uploadVersion(req.params.id, userId, filePath);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.put('/:id/metadata', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await documentService.updateMetadata(req.params.id, req.body, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.post('/:id/archive', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await documentService.archive(req.params.id, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.post('/:id/restore', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await documentService.restore(req.params.id, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.delete('/:id', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await documentService.delete(req.params.id, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.post('/:id/open', asyncHandler(async (req: any, res: any) => {
  const data = await documentService.open(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.post('/:id/export', asyncHandler(async (req: any, res: any) => {
  const data = await documentService.export(req.params.id, req.body?.destinationPath);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.post('/:id/restore-version/:versionId', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await documentService.restoreVersion(req.params.id, req.params.versionId, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

documentsRouter.get('/:id/integrity', asyncHandler(async (req: any, res: any) => {
  const data = await documentService.checkIntegrity(req.params.id);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));


