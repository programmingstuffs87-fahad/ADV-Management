import { z } from 'zod';

export const DocumentValidation = {
  uploadSchema: z.object({
    caseId: z.string().optional(),
    clientId: z.string().optional(),
    taskId: z.string().optional(),
    hearingId: z.string().optional(),
    name: z.string().optional(),
    description: z.string().optional(),
    category: z.string().optional(),
    documentType: z.enum(['case-document', 'court-order', 'legal-notice', 'application', 'evidence', 'contract', 'client-document', 'template']).optional().default('case-document'),
  }),

  updateSchema: z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    category: z.string().optional(),
    documentType: z.enum(['case-document', 'court-order', 'legal-notice', 'application', 'evidence', 'contract', 'client-document', 'template']).optional(),
    status: z.enum(['active', 'archived', 'deleted']).optional(),
  }),
  
  filterSchema: z.object({
    caseId: z.string().optional(),
    clientId: z.string().optional(),
    status: z.enum(['active', 'archived', 'deleted']).optional(),
    category: z.string().optional(),
    search: z.string().optional(),
    limit: z.any().optional(),
    offset: z.any().optional(),
  })
};
