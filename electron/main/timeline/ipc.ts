import { ipcMain } from 'electron';
import { timelineService } from './timeline.service';

export function setupTimelineHandlers() {
  ipcMain.handle('timeline:getCase', async (_, caseId: string) => {
    return timelineService.getCaseTimeline(caseId);
  });

  ipcMain.handle('timeline:getClient', async (_, clientId: string) => {
    return timelineService.getClientTimeline(clientId);
  });
}
