import { ipcMain } from 'electron';
import { courtService } from './court.service';

export function registerCourtsIPC() {
  ipcMain.handle('courts:list', (_, params) => courtService.list(params));
  ipcMain.handle('courts:get', (_, id) => courtService.get(id));
  ipcMain.handle('courts:create', (_, data) => courtService.create(data));
  ipcMain.handle('courts:update', (_, id, data) => courtService.update(id, data));
  ipcMain.handle('courts:delete', (_, id) => courtService.delete(id));
}
