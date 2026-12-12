import { ipcMain } from 'electron';
import { reportsService } from './reports.service';

export function registerReportsIPC() {
  ipcMain.handle('reports:getReportData', async (event, category: string, reportName: string, filters: any) => {
    return reportsService.getReportData(category, reportName, filters);
  });

  ipcMain.handle('reports:exportReport', async (event, category: string, reportName: string, format: string, filters: any) => {
    return reportsService.exportReport(category, reportName, format, filters);
  });
}
