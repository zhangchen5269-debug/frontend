import { QueryKeyFactory, createQueryKeyFactory, KeySuffix } from './queryKeyFactory';
import type { Notification, NotificationType } from '@/types/notification';
import type { PaginationParams } from '@/types/api';

/**
 * Notifications Query Key Factory
 */
export const notificationsQueryKeys = createQueryKeyFactory<
  Notification,
  string,
  { type?: NotificationType; status?: 'unread' | 'read' | 'archived' },
  { q?: string; type?: NotificationType }
>(
  'notifications',
  1 * 60 * 1000, // 1 minute stale time for notifications (very fresh)
  5 * 60 * 1000 // 5 minutes cache time
);

// Extend with notifications-specific methods
const notificationsKeysExtension = {
  ...notificationsQueryKeys,

  // Unread count
  unreadCount: {
    all: () => notificationsQueryKeys.custom(KeySuffix.COUNT, 'unread'),
    refresh: () => notificationsQueryKeys.custom(KeySuffix.COUNT, 'unread', 'refresh'),
  },

  // Notification status operations
  status: {
    read: {
      all: () => notificationsQueryKeys.custom('status', 'read'),
      single: (notificationId: string) => 
        notificationsQueryKeys.custom('status', 'read', notificationId),
      batch: (notificationIds?: string[]) => 
        notificationsQueryKeys.custom('status', 'read', 'batch', notificationIds || 'all'),
    },
    archived: {
      all: () => notificationsQueryKeys.custom('status', 'archived'),
      single: (notificationId: string) => 
        notificationsQueryKeys.custom('status', 'archived', notificationId),
      batch: (notificationIds?: string[]) => 
        notificationsQueryKeys.custom('status', 'archived', 'batch', notificationIds || 'all'),
    },
  },

  // Notification types
  types: {
    byType: (type: NotificationType) => notificationsQueryKeys.custom('type', type),
    grouped: () => notificationsQueryKeys.custom('type', 'grouped'),
  },

  // Notification filters
  filters: {
    unread: () => notificationsQueryKeys.custom('filter', 'unread'),
    read: () => notificationsQueryKeys.custom('filter', 'read'),
    archived: () => notificationsQueryKeys.custom('filter', 'archived'),
    recent: () => notificationsQueryKeys.custom('filter', 'recent'),
    important: () => notificationsQueryKeys.custom('filter', 'important'),
  },

  // Notification preferences
  preferences: {
    all: () => notificationsQueryKeys.custom('preferences'),
    update: () => notificationsQueryKeys.custom('preferences', 'update'),
  },
};

export const notificationKeys = notificationsKeysExtension;

export type NotificationQueryKeys = typeof notificationKeys;

export default notificationKeys;
