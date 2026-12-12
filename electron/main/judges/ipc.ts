import { ipcMain } from 'electron';
import { judgeService } from './judge.service';

export function registerJudgesIPC() {
  ipcMain.handle('judges:list', (_, params) => judgeService.list(params));
  ipcMain.handle('judges:get', (_, id) => judgeService.get(id));
  ipcMain.handle('judges:create', (_, data) => judgeService.create(data));
  ipcMain.handle('judges:update', (_, id, data) => judgeService.update(id, data));
  ipcMain.handle('judges:delete', (_, id) => judgeService.delete(id));
}
