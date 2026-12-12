import { ipcMain } from 'electron';
import { caseService } from './case.service';

export function registerCaseIPC() {
  ipcMain.handle('cases:list', async (_, params) => {
    try {
      return { success: true, data: await caseService.list(params || {}) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:get', async (_, id) => {
    try {
      return { success: true, data: await caseService.getById(id) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:create', async (_, data) => {
    try {
      return { success: true, data: await caseService.create(data) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:update', async (_, { id, data }) => {
    try {
      return { success: true, data: await caseService.update(id, data) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:changeStatus', async (_, { id, status, reason }) => {
    try {
      return { success: true, data: await caseService.changeStatus(id, status, reason) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:archive', async (_, id) => {
    try {
      return { success: true, data: await caseService.archive(id) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:restore', async (_, id) => {
    try {
      return { success: true, data: await caseService.restore(id) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:stats', async () => {
    try {
      return { success: true, data: await caseService.getStats() };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:checkDuplicates', async (_, data) => {
    try {
      return { success: true, data: await caseService.checkDuplicates(data) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:getTimeline', async (_, id) => {
    try {
      return { success: true, data: await caseService.getTimeline(id) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  // Notes
  ipcMain.handle('cases:listNotes', async (_, id) => {
    try {
      return { success: true, data: await caseService.listNotes(id) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:addNote', async (_, { id, content }) => {
    try {
      return { success: true, data: await caseService.addNote(id, content) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:updateNote', async (_, { noteId, content }) => {
    try {
      return { success: true, data: await caseService.updateNote(noteId, content) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:deleteNote', async (_, noteId) => {
    try {
      return { success: true, data: await caseService.deleteNote(noteId) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  // Parties
  ipcMain.handle('cases:listParties', async (_, id) => {
    try {
      return { success: true, data: await caseService.listParties(id) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:addParty', async (_, { id, data }) => {
    try {
      return { success: true, data: await caseService.addParty(id, data) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:updateParty', async (_, { partyId, data }) => {
    try {
      return { success: true, data: await caseService.updateParty(partyId, data) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('cases:deleteParty', async (_, partyId) => {
    try {
      return { success: true, data: await caseService.deleteParty(partyId) };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
}
