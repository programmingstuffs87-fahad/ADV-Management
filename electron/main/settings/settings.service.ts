import { settingsRepository } from './settings.repository';
import { authService } from '../auth/service';

export const settingsService = {
  getSettings: () => {
    authService.requireAuth('settings.view');
    return settingsRepository.getSettings();
  },

  updateSetting: (key: string, value: string, category: string) => {
    const userId = authService.requireAuth('settings.edit');
    settingsRepository.updateSetting(key, value, category, userId);
    settingsRepository.logAudit(userId, 'update_setting', 'setting', key, { value, category });
    return true;
  },

  updateSettings: (settingsArray: Array<{key: string, value: string, category: string}>) => {
    const userId = authService.requireAuth('settings.edit');
    settingsRepository.updateSettings(settingsArray, userId);
    settingsRepository.logAudit(userId, 'update_settings_batch', 'setting', 'batch', { count: settingsArray.length });
    return true;
  }
};
