import { ipcMain } from 'electron';
import { ocrService } from './ocr.service';
import { authService } from '../auth/service';

export function registerOcrIPC() {
  ipcMain.handle('api:ocr:processDocument', async (event, docId: string) => {
    authService.requireAuth('documents.manage');
    return await ocrService.processDocument(docId);
  });

  ipcMain.handle('api:ocr:getJobStatus', async (event, docId: string) => {
    authService.requireAuth('documents.manage');
    return await ocrService.getJobStatus(docId);
  });
}
