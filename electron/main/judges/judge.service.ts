import { judgeRepository } from './judge.repository';
import { authService } from '../auth/service';

export const judgeService = {
  list(params: any) {
    authService.requireAuth();
    return judgeRepository.list(params);
  },

  get(id: string) {
    authService.requireAuth();
    return judgeRepository.get(id);
  },

  create(data: any) {
    authService.requireAuth();
    return judgeRepository.create(data);
  },

  update(id: string, data: any) {
    authService.requireAuth();
    return judgeRepository.update(id, data);
  },

  delete(id: string) {
    authService.requireAuth();
    return judgeRepository.delete(id);
  }
};
