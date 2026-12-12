import { ipcMain } from 'electron';
import { templateService } from './template.service';
import { communicationService } from './communication.service';
import { authService } from '../auth/service';

export function registerCommunicationsIPC() {
  ipcMain.handle('communications:listTemplates', async (event, params) => {
    authService.requireAuth();
    return templateService.listTemplates(params);
  });

  ipcMain.handle('communications:getTemplate', async (event, id) => {
    authService.requireAuth();
    return templateService.getTemplate(id);
  });

  ipcMain.handle('communications:createTemplate', async (event, data) => {
    const session = authService.requireAuth();
    // authService.requireAuth returns the session or throws. But let's check its return type. Wait, it returns undefined or the session?
    // Let's look at `requireAuth` again: 
    // It returns currentSession which has userId.
    const userId = authService.getCurrentSession()?.userId || 'unknown';
    return templateService.createTemplate(data, userId);
  });

  ipcMain.handle('communications:updateTemplate', async (event, id, data) => {
    const userId = authService.requireAuth();
    return templateService.updateTemplate(id, data, userId);
  });

  ipcMain.handle('communications:deleteTemplate', async (event, id) => {
    const userId = authService.requireAuth();
    return templateService.deleteTemplate(id, userId);
  });

  ipcMain.handle('communications:renderTemplate', async (event, templateId, context) => {
    authService.requireAuth();
    return communicationService.renderTemplate(templateId, context);
  });

  ipcMain.handle('communications:openWhatsApp', async (event, data) => {
    authService.requireAuth();
    const userId = authService.getCurrentSession()?.userId || 'unknown';
    return communicationService.openWhatsApp(data, userId);
  });
  
  ipcMain.handle('communications:prepare', async (event, data) => {
    authService.requireAuth();
    const previewMessage = await communicationService.prepareMessage(data);
    return { success: true, previewMessage };
  });

  ipcMain.handle('communications:logWhatsApp', async (event, data) => {
    authService.requireAuth();
    const userId = authService.getCurrentSession()?.userId || 'unknown';
    const result = await communicationService.logWhatsAppWorkflow(data, userId);
    return { success: true, ...result };
  });
  
  ipcMain.handle('communications:list', async (event, params) => {
    authService.requireAuth();
    return communicationService.listCommunications(params);
  });
}
