import { ipcMain } from 'electron';
import { teamService } from './team.service';

export function registerTeamIPC() {
  ipcMain.handle('team:listUsers', async (_, filter, search) => {
    return teamService.listUsers(filter, search);
  });
  
  ipcMain.handle('team:getUser', async (_, id) => {
    return teamService.getUser(id);
  });

  ipcMain.handle('team:createUser', async (_, data) => {
    return await teamService.createUser(data);
  });

  ipcMain.handle('team:updateUser', async (_, id, data) => {
    return teamService.updateUser(id, data);
  });

  ipcMain.handle('team:changePassword', async (_, userId, newPassword) => {
    return await teamService.changePassword(userId, newPassword);
  });

  ipcMain.handle('team:updateStatus', async (_, userId, status) => {
    return teamService.updateStatus(userId, status);
  });

  ipcMain.handle('team:getUserWorkload', async (_, userId) => {
    return teamService.getUserWorkload(userId);
  });
}
