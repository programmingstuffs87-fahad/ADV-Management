import { ipcMain } from 'electron';
import { taskService } from './task.service';

export function registerTaskIPC() {
  ipcMain.handle('tasks:list', async (_, filter) => {
    try {
      const result = await taskService.list(filter);
      return { success: true, data: result.data, total: result.total };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('tasks:get', async (_, id) => {
    try {
      const result = await taskService.getById(id);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('tasks:create', async (_, data) => {
    try {
      const result = await taskService.create(data);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('tasks:update', async (_, id, data) => {
    try {
      const result = await taskService.update(id, data);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('tasks:complete', async (_, id, data) => {
    try {
      const result = await taskService.complete(id, data || {});
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('tasks:cancel', async (_, id) => {
    try {
      const result = await taskService.cancel(id);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('tasks:reopen', async (_, id) => {
    try {
      const result = await taskService.reopen(id);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('tasks:changeDeadline', async (_, id, data) => {
    try {
      const result = await taskService.changeDeadline(id, data);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('tasks:stats', async () => {
    try {
      const stats = await taskService.getStats();
      return { success: true, data: stats };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });
}
