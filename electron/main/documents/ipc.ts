import { ipcMain } from 'electron';
import { documentService } from './document.service';
import { authService } from '../auth/service';

export function registerDocumentIPC() {
  ipcMain.handle('documents:upload', async (_, metadata) => {
    try {
      const userId = authService.requireAuth('documents.create');
      const result = await documentService.upload(metadata, userId);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:uploadVersion', async (_, documentId) => {
    try {
      const userId = authService.requireAuth('documents.update');
      const result = await documentService.uploadVersion(documentId, userId);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:updateMetadata', async (_, id, data) => {
    try {
      const userId = authService.requireAuth('documents.update');
      const result = await documentService.updateMetadata(id, data, userId);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:archive', async (_, id) => {
    try {
      const userId = authService.requireAuth('documents.update');
      const result = await documentService.archive(id, userId);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:restore', async (_, id) => {
    try {
      const userId = authService.requireAuth('documents.update');
      const result = await documentService.restore(id, userId);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:get', async (_, id) => {
    try {
      authService.requireAuth('documents.view');
      const data = await documentService.getById(id);
      return { success: true, data: data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:list', async (_, filter) => {
    try {
      authService.requireAuth('documents.view');
      const result = await documentService.list(filter);
      return { success: true, data: result.data, total: result.total };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:delete', async (_, id) => {
    try {
      const userId = authService.requireAuth('documents.delete');
      await documentService.delete(id, userId);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:open', async (_, id) => {
    try {
      authService.requireAuth('documents.open');
      await documentService.open(id);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:export', async (_, id) => {
    try {
      authService.requireAuth('documents.export');
      const exported = await documentService.export(id);
      return { success: true, data: exported };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:restoreVersion', async (_, documentId, versionId) => {
    try {
      const userId = authService.requireAuth('documents.update');
      const result = await documentService.restoreVersion(documentId, versionId, userId);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:checkIntegrity', async (_, id) => {
    try {
      authService.requireAuth('documents.view');
      const data = await documentService.checkIntegrity(id);
      return { success: true, data: data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('documents:checkAllIntegrity', async () => {
    try {
      authService.requireAuth('documents.view');
      const data = await documentService.checkAllIntegrity();
      return { success: true, data: data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });
}
