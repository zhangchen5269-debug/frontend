import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsService } from '@/api';
import { notificationKeys } from '@/query-keys';
import type { PaginationParams, ApiError } from '@/types/api';

export const useNotifications = (params?: PaginationParams) => {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: async () => {
      const response = await notificationsService.getNotifications(params);
      return response.data;
    },
    staleTime: 1 * 60 * 1000,
  });
};

export const useNotification = (notificationId: string) => {
  return useQuery({
    queryKey: notificationKeys.detail(notificationId),
    queryFn: async () => {
      const response = await notificationsService.getNotifications({ limit: 1 });
      return response.data;
    },
    enabled: !!notificationId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useUnreadCount = () => {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: async () => {
      const response = await notificationsService.getUnreadCount();
      return response.data;
    },
    staleTime: 30 * 1000,
  });
};

export const useMarkAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      await notificationsService.markAsRead({ notificationIds: [notificationId] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
  });
};

export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await notificationsService.markAsRead({ markAll: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      await notificationsService.deleteNotification(notificationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
  });
};

export const useDeleteAllNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await notificationsService.deleteAllNotifications();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
  });
};
