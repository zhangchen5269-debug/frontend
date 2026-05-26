import type { UserPublic } from './user';
import type { Item } from './item';

export type CommentStatus = 'active' | 'hidden' | 'deleted' | 'reported';

export interface Comment {
  id: string;
  itemId: string;
  item?: Item;
  
  content: string;
  images?: string[];
  
  authorId: string;
  author: UserPublic;
  isAnonymous: boolean;
  
  parentId?: string;
  parent?: Comment;
  replies?: Comment[];
  
  status: CommentStatus;
  isPinned: boolean;
  isVerified: boolean;
  
  likeCount: number;
  replyCount: number;
  hasLiked: boolean;
  
  reportedCount?: number;
  lastReportedAt?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface CommentCreateRequest {
  itemId: string;
  content: string;
  images?: File[];
  parentId?: string;
  isAnonymous?: boolean;
}

export interface CommentUpdateRequest {
  content?: string;
  isPinned?: boolean;
}

export interface CommentReportRequest {
  reason: string;
  description?: string;
  category: 'spam' | 'inappropriate' | 'harassment' | 'other';
}
