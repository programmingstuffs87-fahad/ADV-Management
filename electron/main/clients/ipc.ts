import { ipcMain } from 'electron';
import { clientService } from './client.service';

export function registerClientHandlers() {
  ipcMain.handle('clients:list', async (_, args) => {
    try {
      return { success: true, data: await clientService.list(args || {}) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:get', async (_, args) => {
    try {
      return { success: true, data: await clientService.getById(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:create', async (_, args) => {
    try {
      return { success: true, data: await clientService.create(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:update', async (_, args) => {
    try {
      return { success: true, data: await clientService.update(args.id, args.data) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:archive', async (_, args) => {
    try {
      return { success: true, data: await clientService.archive(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:restore', async (_, args) => {
    try {
      return { success: true, data: await clientService.restore(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:stats', async () => {
    try {
      return { success: true, data: await clientService.getStats() };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:uploadPhoto', async (_, args) => {
    try {
      return { success: true, data: await clientService.uploadPhoto(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:removePhoto', async (_, args) => {
    try {
      return { success: true, data: await clientService.removePhoto(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:getPhoto', async (_, args) => {
    try {
      return { success: true, data: await clientService.getPhotoAsDataUrl(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:checkDuplicates', async (_, args) => {
    try {
      return { success: true, data: await clientService.checkDuplicates(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:getTimeline', async (_, args) => {
    try {
      return { success: true, data: await clientService.getTimeline(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:listNotes', async (_, args) => {
    try {
      return { success: true, data: await clientService.listNotes(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:addNote', async (_, args) => {
    try {
      return { success: true, data: await clientService.addNote(args.id, args.content) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:updateNote', async (_, args) => {
    try {
      return { success: true, data: await clientService.updateNote(args.noteId, args.content) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('clients:deleteNote', async (_, args) => {
    try {
      return { success: true, data: await clientService.deleteNote(args) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
}
