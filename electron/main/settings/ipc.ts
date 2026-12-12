import { ipcMain } from 'electron';
import { settingsService } from './settings.service';

export function registerSettingsIPC() {
  ipcMain.handle('settings:getSettings', async () => {
    return settingsService.getSettings();
  });
  
  ipcMain.handle('settings:updateSetting', async (_, key, value, category) => {
    return settingsService.updateSetting(key, value, category);
  });

  ipcMain.handle('settings:updateSettings', async (_, settingsArray) => {
    return settingsService.updateSettings(settingsArray);
  });
}
