import { courtRepository } from './court.repository';
import { authService } from '../auth/service';

export const courtService = {
  list(params: any) {
    authService.requireAuth();
    return courtRepository.list(params);
  },

  get(id: string) {
    authService.requireAuth();
    return courtRepository.get(id);
  },

  create(data: any) {
    authService.requireAuth();
    return courtRepository.create(data);
  },

  update(id: string, data: any) {
    authService.requireAuth();
    return courtRepository.update(id, data);
  },

  delete(id: string) {
    authService.requireAuth();
    return courtRepository.delete(id);
  }
};
