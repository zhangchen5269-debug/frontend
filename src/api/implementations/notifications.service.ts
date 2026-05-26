import { axiosInstance } from '@/api/http';
import type {
  ApiSuccessResponse,
  ApiPaginatedResponse,
  PaginationParams,
} from '@/types/api';
import type {
  NotificationsService,
} from '@/api/services';
import type {
  Notification,
  NotificationCreateRequest,
  NotificationMarkReadRequest,
  NotificationMarkArchivedRequest,
} from '@/types/notification';

export const notificationsService: NotificationsService = {
  async getNotifications(
    params?: PaginationParams
  ): Promise<ApiPaginatedResponse<Notification>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Notification>>(
      '/notifications',
      { params }
    );
    return response.data;
  },

  async getUnreadCount(): Promise<ApiSuccessResponse<{ count: number }>> {
    const response = await axiosInstance.get<ApiSuccessResponse<{ count: number }>>(
      '/notifications/unread-count'
    );
    return response.data;
  },

  async markAsRead(
    request?: NotificationMarkReadRequest
  ): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/notifications/mark-read',
      request
    );
    return response.data;
  },

  async markAsArchived(
    request?: NotificationMarkArchivedRequest
  ): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/notifications/mark-archived',
      request
    );
    return response.data;
  },

  async deleteNotification(notificationId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>(
      `/notifications/${notificationId}`
    );
    return response.data;
  },

  async deleteAllNotifications(): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>('/notifications');
    return response.data;
  },

  async createNotification(
    request: NotificationCreateRequest
  ): Promise<ApiSuccessResponse<Notification>> {
    const response = await axiosInstance.post<ApiSuccessResponse<Notification>>(
      '/notifications',
      request
    );
    return response.data;
  },
};
