import { ipcMain } from 'electron';
import { backupService } from './backup.service';
import { authService } from '../auth/service';

export function registerBackupIPC() {
  ipcMain.handle('backup:create', async () => {
    try {
      authService.requireAuth('backup.manage');
      return { success: true, data: await backupService.createBackup() };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('backup:validate', async (_, path: string) => {
    try {
      authService.requireAuth('backup.manage');
      return { success: true, data: await backupService.validateBackup(path) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('backup:restore', async (_, path: string) => {
    try {
      authService.requireAuth('backup.manage');
      return { success: true, data: await backupService.restoreBackup(path) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('backup:import', async (_, { entity, path }: { entity: string, path: string }) => {
    try {
      const userId = authService.requireAuth('backup.manage');
      return { success: true, data: await backupService.logicalImportCommit(entity, path, userId) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
}
