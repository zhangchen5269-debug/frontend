
import { useMutation, useQuery } from '@tanstack/react-query';
import { notificationsService } from '@/api';
import { useToastStore } from '@/store';
import { notificationKeys } from '@/query-keys';
import { useQueryInvalidator, useOptimisticUpdate } from '../infrastructure/useQueryUtils';
import type {
  Notification,
  NotificationMarkReadRequest,
  NotificationMarkArchivedRequest,
} from '@/types/notification';
import type { PaginationParams, ApiError } from '@/types/api';

export const useNotifications = (params?: PaginationParams) =&gt; {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: async () =&gt; {
      const response = await notificationsService.getNotifications(params);
      return response.data;
    },
    staleTime: 1 * 60 * 1000,
  });
};

export const useUnreadNotificationCount = () =&gt; {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: async () =&gt; {
      const response = await notificationsService.getUnreadCount();
      return response.data.count;
    },
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
};

export const useMarkNotificationsRead = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async (request?: NotificationMarkReadRequest) =&gt; {
      await notificationsService.markAsRead(request);
    },
    onSuccess: () =&gt; {
      invalidator.notifications.invalidateAll();
      addToast({
        type: 'success',
        title: 'Notifications marked as read',
        message: 'All notifications have been marked as read.',
      });
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not mark notifications as read',
      });
    },
  });
};

export const useMarkNotificationsArchived = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async (request?: NotificationMarkArchivedRequest) =&gt; {
      await notificationsService.markAsArchived(request);
    },
    onSuccess: () =&gt; {
      invalidator.notifications.invalidateAll();
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not archive notifications',
      });
    },
  });
};

export const useDeleteNotification = () =&gt; {
  const invalidator = useQueryInvalidator();
  const optimisticUpdate = useOptimisticUpdate();
  const { addToast } = useToastStore();
  const { createDeleteOptimisticUpdate } = optimisticUpdate;
  
  return useMutation({
    mutationFn: async (notificationId: string) =&gt; {
      await notificationsService.deleteNotification(notificationId);
      return notificationId;
    },
    ...createDeleteOptimisticUpdate&lt;Notification, string&gt;({
      getListQueryKey: () =&gt; notificationKeys.lists(),
      getId: (id) =&gt; id,
      onSettled: () =&gt; {
        invalidator.notifications.invalidateAll();
      },
    }),
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Delete failed',
        message: error.message || 'Could not delete notification',
      });
    },
  });
};

export const useDeleteAllNotifications = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async () =&gt; {
      await notificationsService.deleteAllNotifications();
    },
    onSuccess: () =&gt; {
      invalidator.notifications.invalidateAll();
      addToast({
        type: 'success',
        title: 'Notifications deleted',
        message: 'All notifications have been deleted.',
      });
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Delete failed',
        message: error.message || 'Could not delete notifications',
      });
    },
  });
};

