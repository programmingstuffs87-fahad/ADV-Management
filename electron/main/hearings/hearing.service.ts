import { db } from '../db';
import { cases } from '../db/schema';
import { eq } from 'drizzle-orm';
import { authService } from '../auth/service';
import { hearingRepository } from './hearing.repository';
import { 
  createHearingSchema, 
  updateHearingSchema, 
  completeHearingSchema, 
  adjournHearingSchema, 
  rescheduleHearingSchema 
} from './hearing.validation';
import { notificationRepository } from '../notifications/notification.repository';

export const hearingService = {
  async create(data: any): Promise<any> {
    const userId = await authService.requireAuth();
    const validatedData = createHearingSchema.parse(data);
    if (data.caseId && data.clientId) {
      const caseRec = db.select().from(cases).where(eq(cases.id, data.caseId)).get();
      if (caseRec && caseRec.clientId !== data.clientId) {
        throw new Error('Cross-client leakage: Case does not belong to the specified client');
      }
    }
    const hearing = await hearingRepository.create(validatedData, userId);

    if (hearing.responsibleAdvocateId && hearing.responsibleAdvocateId !== userId) {
      await notificationRepository.create({
        userId: hearing.responsibleAdvocateId,
        type: 'hearing',
        title: 'New Hearing Assigned',
        message: `You have been assigned to a hearing on ${hearing.hearingDate}`,
        linkPage: 'hearings',
        linkId: hearing.id
      });
    }

    return hearing;
  },

  async update(id: string, data: any): Promise<any> {
    const userId = await authService.requireAuth();
    const validatedData = updateHearingSchema.parse(data);
    if (data.caseId && data.clientId) {
      const caseRec = db.select().from(cases).where(eq(cases.id, data.caseId)).get();
      if (caseRec && caseRec.clientId !== data.clientId) {
        throw new Error('Cross-client leakage: Case does not belong to the specified client');
      }
    }
    const existing = await hearingRepository.getById(id);
    const updated = await hearingRepository.update(id, validatedData, userId);

    if (existing && updated.responsibleAdvocateId && updated.responsibleAdvocateId !== userId) {
      if (existing.hearingDate !== updated.hearingDate || existing.hearingTime !== updated.hearingTime) {
        await notificationRepository.create({
          userId: updated.responsibleAdvocateId,
          type: 'hearing',
          title: 'Hearing Rescheduled',
          message: `Your hearing has been rescheduled to ${updated.hearingDate} ${updated.hearingTime || ''}`,
          linkPage: 'hearings',
          linkId: id
        });
      } else if (updated.status === 'adjourned' && existing.status !== 'adjourned') {
        await notificationRepository.create({
          userId: updated.responsibleAdvocateId,
          type: 'hearing',
          title: 'Hearing Adjourned',
          message: `Your hearing on ${updated.hearingDate} was adjourned.`,
          linkPage: 'hearings',
          linkId: id
        });
      }
    }

    return updated;
  },

  async get(id: string): Promise<any> {
    await authService.requireAuth();
    return hearingRepository.getById(id);
  },

    async getStats(): Promise<any> {
    await authService.requireAuth();
    return hearingRepository.getStats();
  },
  async list(filter: any = {}): Promise<any> {
    await authService.requireAuth();
    return hearingRepository.list(filter);
  },

  async delete(id: string): Promise<void> {
    const userId = await authService.requireAuth();
    return hearingRepository.delete(id, userId);
  },

  async complete(id: string, data: any): Promise<any> {
    const userId = await authService.requireAuth();
    const validatedData = completeHearingSchema.parse(data);
    return hearingRepository.complete(id, validatedData, userId);
  },

  async adjourn(id: string, data: any): Promise<any> {
    const userId = await authService.requireAuth();
    const validatedData = adjournHearingSchema.parse(data);
    const updated = await hearingRepository.adjourn(id, validatedData, userId);

    if (updated.responsibleAdvocateId && updated.responsibleAdvocateId !== userId) {
      await notificationRepository.create({
        userId: updated.responsibleAdvocateId,
        type: 'hearing',
        title: 'Hearing Adjourned',
        message: `Your hearing on ${updated.hearingDate} was adjourned.`,
        linkPage: 'hearings',
        linkId: id
      });
    }

    return updated;
  },

  async reschedule(id: string, data: any): Promise<any> {
    const userId = await authService.requireAuth();
    const validatedData = rescheduleHearingSchema.parse(data);
    const updated = await hearingRepository.reschedule(id, validatedData, userId);

    if (updated.responsibleAdvocateId && updated.responsibleAdvocateId !== userId) {
      await notificationRepository.create({
        userId: updated.responsibleAdvocateId,
        type: 'hearing',
        title: 'Hearing Rescheduled',
        message: `Your hearing has been rescheduled to ${updated.hearingDate} ${updated.hearingTime || ''}`,
        linkPage: 'hearings',
        linkId: id
      });
    }

    return updated;
  },

  async checkConflicts(data: any): Promise<any> {
    await authService.requireAuth();
    const { date, startTime, endTime, advocateId, court, caseId, excludeHearingId } = data;
    return hearingRepository.checkConflicts(date, startTime, endTime, advocateId, court, caseId, excludeHearingId);
  },

  async getDashboardStats(): Promise<any> {
    await authService.requireAuth();
    return hearingRepository.getDashboardStats();
  }
};
