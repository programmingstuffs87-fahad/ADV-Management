import { ipcMain } from 'electron';
import { hearingService } from './hearing.service';

export function registerHearingIpcHandlers() {
  ipcMain.handle('hearings:list', async (_, filter) => {
    try {
      return await hearingService.list(filter);
    } catch (error: any) {
      console.error('Failed to list hearings:', error);
      throw new Error(error.message || 'Failed to list hearings');
    }
  });

  ipcMain.handle('hearings:get', async (_, id: string) => {
    try {
      return await hearingService.get(id);
    } catch (error: any) {
      console.error('Failed to get hearing:', error);
      throw new Error(error.message || 'Failed to get hearing');
    }
  });

  ipcMain.handle('hearings:create', async (_, data: any) => {
    try {
      return await hearingService.create(data);
    } catch (error: any) {
      console.error('Failed to create hearing:', error);
      throw new Error(error.message || 'Failed to create hearing');
    }
  });

  ipcMain.handle('hearings:update', async (_, id: string, data: any) => {
    try {
      return await hearingService.update(id, data);
    } catch (error: any) {
      console.error('Failed to update hearing:', error);
      throw new Error(error.message || 'Failed to update hearing');
    }
  });

  ipcMain.handle('hearings:delete', async (_, id: string) => {
    try {
      await hearingService.delete(id);
      return { success: true };
    } catch (error: any) {
      console.error('Failed to delete hearing:', error);
      throw new Error(error.message || 'Failed to delete hearing');
    }
  });

  ipcMain.handle('hearings:complete', async (_, id: string, data: any) => {
    try {
      return await hearingService.complete(id, data);
    } catch (error: any) {
      console.error('Failed to complete hearing:', error);
      throw new Error(error.message || 'Failed to complete hearing');
    }
  });

  ipcMain.handle('hearings:adjourn', async (_, id: string, data: any) => {
    try {
      return await hearingService.adjourn(id, data);
    } catch (error: any) {
      console.error('Failed to adjourn hearing:', error);
      throw new Error(error.message || 'Failed to adjourn hearing');
    }
  });

  ipcMain.handle('hearings:reschedule', async (_, id: string, data: any) => {
    try {
      return await hearingService.reschedule(id, data);
    } catch (error: any) {
      console.error('Failed to reschedule hearing:', error);
      throw new Error(error.message || 'Failed to reschedule hearing');
    }
  });

  ipcMain.handle('hearings:checkConflicts', async (_, data: any) => {
    try {
      return await hearingService.checkConflicts(data);
    } catch (error: any) {
      console.error('Failed to check conflicts:', error);
      throw new Error(error.message || 'Failed to check conflicts');
    }
  });

  ipcMain.handle('hearings:stats', async () => {
    try {
      return await hearingService.getDashboardStats();
    } catch (error: any) {
      console.error('Failed to get dashboard stats:', error);
      throw new Error(error.message || 'Failed to get dashboard stats');
    }
  });
}
