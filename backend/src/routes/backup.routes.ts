import { Router, Request, Response } from 'express';
import { backupService, authService } from '../services/index.js';
import { asyncHandler } from './helper.js';
import multer from 'multer';
import os from 'os';

export const backupRouter = Router();

const upload = multer({ dest: os.tmpdir() });

backupRouter.post('/create', asyncHandler(async (req: Request, res: Response) => {
  authService.requireAuth('settings.manage');
  const data = await backupService.createBackup(req.body?.targetPath);
  if (data?.success && data.filePath) {
    res.download(data.filePath, 'backup.amsbackup');
  } else {
    res.status(500).json({ success: false, error: 'Backup creation failed' });
  }
}));

backupRouter.post('/validate', upload.single('file'), asyncHandler(async (req: Request, res: Response) => {
  authService.requireAuth('settings.manage');
  if (!req.file) {
    res.status(400).json({ success: false, error: 'No file uploaded' });
    return;
  }
  const data = await backupService.validateBackup(req.file.path);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

backupRouter.post('/restore', upload.single('file'), asyncHandler(async (req: Request, res: Response) => {
  authService.requireAuth('settings.manage');
  if (!req.file) {
    res.status(400).json({ success: false, error: 'No file uploaded' });
    return;
  }
  const data = await backupService.restoreBackup(req.file.path, req.body.confirmed ?? true);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));

backupRouter.post('/import/preview', upload.single('file'), asyncHandler(async (req: Request, res: Response) => {
  authService.requireAuth('settings.manage');
  if (!req.file) {
    res.status(400).json({ success: false, error: 'No file uploaded' });
    return;
  }
  const data = await backupService.logicalImportPreview((req.body.entity as string), req.file.path);
  res.json({ success: true, ...data });
}));

backupRouter.post('/import/commit', upload.single('file'), asyncHandler(async (req: Request, res: Response) => {
  authService.requireAuth('settings.manage');
  if (!req.file) {
    res.status(400).json({ success: false, error: 'No file uploaded' });
    return;
  }
  const userId = '00000000-0000-0000-0000-000000000000'; // Or from session if available
  const data = await backupService.logicalImportCommit((req.body.entity as string), req.file.path, userId);
  res.json({ success: true, ...data });
}));

backupRouter.get('/export/:entity', asyncHandler(async (req: Request, res: Response) => {
  const entity = req.params.entity;
  if (entity === 'clients') authService.requireAuth('clients.view');
  else if (entity === 'cases') authService.requireAuth('cases.view');
  else if (entity === 'tasks') authService.requireAuth('tasks.view');
  else authService.requireAuth('settings.manage');

  const csvString = await backupService.logicalExport(req.params.entity as string);
  res.setHeader('Content-Type', 'text/csv');
  res.send(csvString);
}));



