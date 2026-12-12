import { getElectronApp, getElectronDialog } from '../electron-compat';
import { clientRepository } from './client.repository';
import { clientValidation } from './client.validation';
import { authService } from '../auth/service';
import path from 'node:path';
import fs from 'node:fs';
import { db } from '../db/index';
import { cases, invoices, payments } from '../db/schema';

export const clientService = {
  async list(params: any) {
    authService.requireAuth(); // Require login
    const result = await clientRepository.list(params);
    const clients = result.data;
    
    if (clients.length === 0) return result;
    
    const allCases = db.select({ clientId: cases.clientId, status: cases.status }).from(cases).all();
    const caseMap: Record<string, { total: number; active: number; closed: number }> = {};
    for (const c of allCases) {
      if (!caseMap[c.clientId]) caseMap[c.clientId] = { total: 0, active: 0, closed: 0 };
      caseMap[c.clientId].total++;
      if (c.status === 'active' || c.status === 'pending') caseMap[c.clientId].active++;
      if (c.status === 'closed' || c.status === 'won') caseMap[c.clientId].closed++;
    }
    
    const allInvoices = db.select({ clientId: invoices.clientId, amount: invoices.amount }).from(invoices).all();
    const allPayments = db.select({ clientId: payments.clientId, amount: payments.amount }).from(payments).all();
    
    const financeMap: Record<string, { invoiced: number; paid: number }> = {};
    for (const inv of allInvoices) {
      if (!financeMap[inv.clientId]) financeMap[inv.clientId] = { invoiced: 0, paid: 0 };
      financeMap[inv.clientId].invoiced += inv.amount;
    }
    for (const pay of allPayments) {
      if (!financeMap[pay.clientId]) financeMap[pay.clientId] = { invoiced: 0, paid: 0 };
      financeMap[pay.clientId].paid += pay.amount / 100;
    }
    
    const mappedData = clients.map(c => {
      const caseStats = caseMap[c.id] || { total: 0, active: 0, closed: 0 };
      const finance = financeMap[c.id] || { invoiced: 0, paid: 0 };
      return {
        ...c,
        computedStats: {
          totalCases: caseStats.total,
          activeCases: caseStats.active,
          closedCases: caseStats.closed,
          totalInvoiced: finance.invoiced,
          totalPaid: finance.paid,
          outstandingBalance: finance.invoiced - finance.paid
        }
      };
    });
    return { ...result, data: mappedData };
  },
  
  async getById(id: string) {
    authService.requireAuth();
    const client = await clientRepository.getById(id);
    if (!client) throw new Error('Client not found');
    const computedStats = await clientRepository.getClientComputedStats(id);
    return { ...client, computedStats };
  },
  
  async create(data: any) {
    const userId = authService.requireAuth();
    const validated: any = clientValidation.validateCreate(data);
    
    if (!validated.clientNumber) {
      const latest = await clientRepository.getLatestClientNumber();
      if (latest && latest.startsWith('CL-')) {
        const num = parseInt(latest.replace('CL-', ''), 10);
        validated.clientNumber = `CL-${(num + 1).toString().padStart(4, '0')}`;
      } else {
        validated.clientNumber = 'CL-0001';
      }
    }
    
    const id = await clientRepository.create(validated, userId);
    return { id, clientNumber: validated.clientNumber };
  },
  
  async update(id: string, data: any) {
    const userId = authService.requireAuth();
    const validated = clientValidation.validateUpdate(data);
    await clientRepository.update(id, validated, userId);
    return true;
  },
  
  async archive(id: string) {
    const userId = authService.requireAuth();
    await clientRepository.archive(id, userId);
    return true;
  },
  
  async restore(id: string) {
    const userId = authService.requireAuth();
    await clientRepository.restore(id, userId);
    return true;
  },
  
  async getStats() {
    authService.requireAuth();
    return clientRepository.getStats();
  },
  
  async uploadPhoto(clientId: string) {
    const userId = authService.requireAuth();
    const dialog = getElectronDialog();
    if (!dialog) throw new Error('Not available');
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp'] }]
    });
    
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    
    const filePath = result.filePaths[0];
    const stat = fs.statSync(filePath);
    if (stat.size > 5 * 1024 * 1024) {
      throw new Error('File size exceeds 5MB limit');
    }
    
    const ext = path.extname(filePath).toLowerCase();
    const photosDir = path.join((getElectronApp()?.getPath('userData') || process.cwd() + '/.dev_data'), 'client-photos');
    if (!fs.existsSync(photosDir)) {
      fs.mkdirSync(photosDir, { recursive: true });
    }
    
    const fileName = `${clientId}${ext}`;
    const destPath = path.join(photosDir, fileName);
    fs.copyFileSync(filePath, destPath);
    
    const photoPath = `client-photos/${fileName}`;
    await clientRepository.update(clientId, { photoPath }, userId);
    return photoPath;
  },
  
  async removePhoto(clientId: string) {
    const userId = authService.requireAuth();
    const client = await clientRepository.getById(clientId);
    if (client && client.photoPath) {
      const fullPath = path.join((getElectronApp()?.getPath('userData') || process.cwd() + '/.dev_data'), client.photoPath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
      await clientRepository.update(clientId, { photoPath: null }, userId);
    }
    return true;
  },
  
  async getPhotoAsDataUrl(clientId: string): Promise<string | null> {
    const client = await clientRepository.getById(clientId);
    if (!client || !client.photoPath) return null;
    
    const fullPath = path.join((getElectronApp()?.getPath('userData') || process.cwd() + '/.dev_data'), client.photoPath);
    if (!fs.existsSync(fullPath)) return null;
    
    const ext = path.extname(fullPath).toLowerCase().replace('.', '');
    const data = fs.readFileSync(fullPath).toString('base64');
    return `data:image/${ext};base64,${data}`;
  },
  
  async checkDuplicates(data: any) {
    authService.requireAuth();
    return clientRepository.checkDuplicates(data);
  },
  
  async getTimeline(clientId: string) {
    authService.requireAuth();
    return clientRepository.getTimeline(clientId);
  },
  
  async listNotes(clientId: string) {
    authService.requireAuth();
    return clientRepository.listNotes(clientId);
  },
  
  async addNote(clientId: string, content: string) {
    const userId = authService.requireAuth();
    return clientRepository.addNote(clientId, content, userId);
  },
  
  async updateNote(noteId: string, content: string) {
    const userId = authService.requireAuth();
    return clientRepository.updateNote(noteId, content, userId);
  },
  
  async deleteNote(noteId: string) {
    const userId = authService.requireAuth();
    return clientRepository.deleteNote(noteId, userId);
  }
};
