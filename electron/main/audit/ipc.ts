import { ipcMain } from 'electron';
import { auditService } from './audit.service';

export function registerAuditIPC() {
  ipcMain.handle('audit:listLogs', async (_, filters) => {
    return auditService.listLogs(filters);
  });
}
