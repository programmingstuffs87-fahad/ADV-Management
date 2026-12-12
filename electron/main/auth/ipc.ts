import { ipcMain } from 'electron';
import { authService } from './service';

export function registerAuthIPC() {
  ipcMain.handle('auth:checkSetup', async () => {
    try {
      return { success: true, data: await authService.checkSetupRequired() };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:setupFirstAdmin', async (_, payload) => {
    try {
      return { success: true, data: await authService.setupFirstAdmin(payload) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:login', async (_, payload) => {
    try {
      return { success: true, data: await authService.login(payload) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:logout', async () => {
    try {
      return { success: true, data: await authService.logout() };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:lock', async () => {
    try {
      return { success: true, data: await authService.lock() };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:unlock', async (_, payload) => {
    try {
      return { success: true, data: await authService.unlock(payload) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:changePassword', async (_, payload) => {
    try {
      return { success: true, data: await authService.changePassword(payload) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:getSession', async () => {
    try {
      return { success: true, data: authService.getCurrentSession() };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:listUsers', async () => {
    try {
      return { success: true, data: await authService.listUsers() };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:updateProfile', async (_, payload) => {
    try {
      return { success: true, data: await authService.updateProfile(payload) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
}
