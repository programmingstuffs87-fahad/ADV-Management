import { ipcMain } from 'electron';
import { dashboardService } from './dashboard.service';

export function registerDashboardIPC() {
  ipcMain.handle('dashboard:getSummary', async () => {
    try {
      const data = await dashboardService.getSummary();
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('dashboard:getMetrics', async () => {
    try {
      // The instruction specifies getMetrics, we can just return getSummary as it has the stats we need
      const data = await dashboardService.getSummary();
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
}
