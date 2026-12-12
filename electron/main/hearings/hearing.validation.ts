import { z } from 'zod';

export const createHearingSchema = z.object({
  caseId: z.string().min(1, 'Case ID is required'),
  hearingType: z.string().optional(),
  hearingDate: z.string().min(1, 'Hearing date is required'),
  hearingTime: z.string().optional(),
  endTime: z.string().optional(),
  duration: z.number().int().optional(),
  court: z.string().optional(),
  judge: z.string().optional(),
  courtroom: z.string().optional(),
  bench: z.string().optional(),
  purpose: z.string().optional(),
  status: z.enum(['scheduled', 'attended', 'completed', 'adjourned', 'cancelled', 'postponed', 'missed']).optional().default('scheduled'),
  outcome: z.string().optional(),
  orderSummary: z.string().optional(),
  adjournmentReason: z.string().optional(),
  notes: z.string().optional(),
  nextHearingId: z.string().optional(),
  responsibleAdvocateId: z.string().optional(),
  assignedStaffId: z.string().optional(),
  reminderEnabled: z.boolean().optional(),
  reminderTiming: z.string().optional(),
});

export const updateHearingSchema = createHearingSchema.partial();

export const completeHearingSchema = z.object({
  status: z.literal('completed'),
  outcome: z.string().optional(),
  orderSummary: z.string().optional(),
  notes: z.string().optional()
});

export const adjournHearingSchema = z.object({
  status: z.literal('adjourned'),
  adjournmentReason: z.string().min(1, 'Adjournment reason is required'),
  nextHearingDate: z.string().min(1, 'Next hearing date is required'),
  nextHearingTime: z.string().optional(),
  notes: z.string().optional()
});

export const rescheduleHearingSchema = z.object({
  newDate: z.string().min(1, 'New date is required'),
  newTime: z.string().optional(),
  reason: z.string().min(1, 'Reason is required')
});
