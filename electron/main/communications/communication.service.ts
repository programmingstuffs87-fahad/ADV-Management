import { db } from '../db/index';
import { communications, messageTemplates, clients, cases, hearings, invoices, settings } from '../db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { templateService } from './template.service';

import { getElectronShell } from '../electron-compat';

export const communicationService = {
  async renderTemplate(templateId: string, context: any) {
    const template = await templateService.getTemplate(templateId);
    let body = template.body;

    let clientData: any = null;
    let caseData: any = null;
    let hearingData: any = null;
    let invoiceData: any = null;

    if (context.clientId) {
      const res = await db.select().from(clients).where(eq(clients.id, context.clientId));
      if (res.length) clientData = res[0];
    }
    if (context.caseId) {
      const res = await db.select().from(cases).where(eq(cases.id, context.caseId));
      if (res.length) caseData = res[0];
    }
    if (context.hearingId) {
      const res = await db.select().from(hearings).where(eq(hearings.id, context.hearingId));
      if (res.length) hearingData = res[0];
    }
    if (context.invoiceId) {
      const res = await db.select().from(invoices).where(eq(invoices.id, context.invoiceId));
      if (res.length) invoiceData = res[0];
    }

    const replacements: Record<string, string> = {
      'client_name': clientData?.name || '',
      'case_number': caseData?.caseNumber || '',
      'case_title': caseData?.title || '',
      'hearing_date': hearingData?.hearingDate || '',
      'hearing_time': hearingData?.hearingTime || '',
      'invoice_number': invoiceData?.invoiceNumber || '',
      'invoice_total': invoiceData?.total?.toString() || '',
      'invoice_due_date': invoiceData?.dueDate || '',
    };

    for (const [key, value] of Object.entries(replacements)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      body = body.replace(regex, value);
    }

    return body;
  },

  normalizePhone(phone: string): string {
    let p = phone.replace(/[^0-9+]/g, '');
    if (p.startsWith('00')) {
      p = '+' + p.slice(2);
    }
    if (p.startsWith('03')) {
      p = '92' + p.slice(1);
    }
    if (p.startsWith('+')) {
      p = p.slice(1);
    }
    return p;
  },

  async openWhatsApp(data: {
    message: string;
    recipientPhone: string;
    clientId: string;
    caseId?: string;
    hearingId?: string;
    taskId?: string;
    invoiceId?: string;
    templateId?: string;
  }, userId: string) {
    const phone = this.normalizePhone(data.recipientPhone);

    const newComm = {
      id: randomUUID(),
      clientId: data.clientId,
      caseId: data.caseId || null,
      hearingId: data.hearingId || null,
      taskId: data.taskId || null,
      invoiceId: data.invoiceId || null,
      channel: 'whatsapp' as const,
      type: 'whatsapp_message',
      recipientPhone: phone,
      templateId: data.templateId || null,
      message: data.message,
      initiatedById: userId,
      status: 'opened' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.insert(communications).values(newComm);

    const encodedMessage = encodeURIComponent(data.message);
    const urlString = `https://wa.me/${phone}?text=${encodedMessage}`;
    const parsedUrl = new URL(urlString);
    
    if (['http:', 'https:', 'whatsapp:'].includes(parsedUrl.protocol)) {
      const shell = getElectronShell();
      if (shell) {
        await shell.openExternal(parsedUrl.toString());
      }
    } else {
      throw new Error('Security Error: Invalid URL protocol');
    }

    return { ...newComm, url: parsedUrl.toString() };
  },
  
  async prepareMessage(data: { clientId: string, templateId: string, caseId?: string }) {
    const template = await templateService.getTemplate(data.templateId);
    let body = template.body;

    let clientData: any = null;
    let caseData: any = null;
    let firmName = '';

    const resClient = await db.select().from(clients).where(eq(clients.id, data.clientId));
    if (resClient.length) clientData = resClient[0];

    if (data.caseId) {
      const resCase = await db.select().from(cases).where(eq(cases.id, data.caseId));
      if (resCase.length) caseData = resCase[0];
    }

    const resSettings = await db.select().from(settings).where(eq(settings.key, 'firmName'));
    if (resSettings.length) firmName = resSettings[0].value;

    const replacements: Record<string, string> = {
      'clientName': clientData?.name || '',
      'caseTitle': caseData?.title || '',
      'firmName': firmName || '',
    };

    for (const [key, value] of Object.entries(replacements)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      body = body.replace(regex, value);
    }

    return body;
  },

  async logWhatsAppWorkflow(data: { clientId: string, caseId?: string, message: string }, userId: string) {
    const resClient = await db.select().from(clients).where(eq(clients.id, data.clientId));
    if (!resClient.length) throw new Error('Client not found');
    const clientData = resClient[0];
    if (!clientData.phone) throw new Error('Client does not have a phone number');

    const phone = this.normalizePhone(clientData.phone);

    const newComm = {
      id: randomUUID(),
      clientId: data.clientId,
      caseId: data.caseId || null,
      channel: 'whatsapp' as const,
      type: 'whatsapp_message',
      recipientPhone: phone,
      message: data.message,
      initiatedById: userId,
      status: 'opened' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.insert(communications).values(newComm);

    const encodedMessage = encodeURIComponent(data.message);
    const urlString = `https://wa.me/${phone}?text=${encodedMessage}`;
    return { url: urlString, communicationId: newComm.id };
  },
  
  async listCommunications(params?: any) {
    // simplified list
    const results = await db.select().from(communications);
    return results;
  }
};
