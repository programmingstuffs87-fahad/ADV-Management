import { auditRepository } from './audit.repository';
import { authService } from '../auth/service';

export const auditService = {
  listLogs: (filters: { userId?: string, action?: string, entityType?: string, startDate?: string, endDate?: string, page?: number, limit?: number }) => {
    authService.requireAuth('audit.view');
    return auditRepository.listLogs(filters);
  }
};
