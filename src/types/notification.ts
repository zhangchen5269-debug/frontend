import type { UserPublic } from './user';
import type { Item } from './item';

export type NotificationType = 
  | 'item_claimed'
  | 'item_matched'
  | 'item_resolved'
  | 'comment_added'
  | 'comment_liked'
  | 'comment_replied'
  | 'message_received'
  | 'system'
  | 'verification'
  | 'promotional';

export type NotificationStatus = 'unread' | 'read' | 'archived';

export interface Notification {
  id: string;
  userId: string;
  user?: UserPublic;
  
  type: NotificationType;
  status: NotificationStatus;
  
  title: string;
  body: string;
  data?: Record<string, unknown>;
  
  relatedItemId?: string;
  relatedItem?: Item;
  relatedUserId?: string;
  relatedUser?: UserPublic;
  
  actionUrl?: string;
  actionText?: string;
  isActionRequired?: boolean;
  
  isPush?: boolean;
  isEmail?: boolean;
  isSms?: boolean;
  
  pushSentAt?: string;
  emailSentAt?: string;
  smsSentAt?: string;
  
  readAt?: string;
  archivedAt?: string;
  
  createdAt: string;
  expiresAt?: string;
}

export interface NotificationCreateRequest {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  relatedItemId?: string;
  relatedUserId?: string;
  actionUrl?: string;
  actionText?: string;
  isActionRequired?: boolean;
  sendPush?: boolean;
  sendEmail?: boolean;
  sendSms?: boolean;
}

export interface NotificationMarkReadRequest {
  notificationIds?: string[];
  markAll?: boolean;
}

export interface NotificationMarkArchivedRequest {
  notificationIds?: string[];
  markAll?: boolean;
}
