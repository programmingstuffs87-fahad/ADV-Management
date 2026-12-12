import { ipcMain } from 'electron';
import { notificationService } from './notification.service';

export function registerNotificationIPC() {
  ipcMain.handle('notifications:list', async () => {
    try {
      const result = await notificationService.listForCurrentUser();
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('notifications:listUnread', async () => {
    try {
      const result = await notificationService.listUnreadForCurrentUser();
      return { success: true, data: result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('notifications:unread', async () => {
    try {
      const count = await notificationService.unreadCount();
      return { success: true, data: count };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('notifications:markRead', async (_, id) => {
    try {
      await notificationService.markRead(id);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('notifications:markAllRead', async () => {
    try {
      await notificationService.markAllRead();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('notifications:dismiss', async (_, id) => {
    try {
      await notificationService.dismiss(id);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
}
