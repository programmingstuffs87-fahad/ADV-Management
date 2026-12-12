import { notificationRepository } from './notification.repository';
import { authService } from '../auth/service';

export const notificationService = {
  async listForCurrentUser() {
    const userId = authService.requireAuth();
    if (!userId) return [];
    return notificationRepository.list(userId);
  },

  async listUnreadForCurrentUser() {
    const userId = authService.requireAuth();
    if (!userId) return [];
    return notificationRepository.listUnread(userId);
  },

  async unreadCount() {
    const userId = authService.requireAuth();
    if (!userId) return 0;
    const unread = await notificationRepository.listUnread(userId);
    return unread.length;
  },

  async markRead(id: string) {
    const userId = authService.requireAuth();
    if (userId) await notificationRepository.markRead(id, userId);
  },

  async markAllRead() {
    const userId = authService.requireAuth();
    if (userId) await notificationRepository.markAllRead(userId);
  },
  
  async dismiss(id: string) {
    const userId = authService.requireAuth();
    if (userId) await notificationRepository.dismiss(id, userId);
  }
};
