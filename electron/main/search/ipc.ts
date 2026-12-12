import { ipcMain } from 'electron';
import { searchService } from './search.service';

export function setupSearchHandlers() {
  ipcMain.handle('search:global', async (_, query: string, limit?: number) => {
    return searchService.globalSearch(query, limit);
  });
}
