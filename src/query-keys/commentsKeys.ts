import { QueryKeyFactory, createQueryKeyFactory, KeySuffix } from './queryKeyFactory';
import type { Comment } from '@/types/comment';
import type { PaginationParams } from '@/types/api';

/**
 * Comments Query Key Factory
 */
export const commentsQueryKeys = createQueryKeyFactory<
  Comment,
  string,
  { itemId: string },
  { itemId: string; q?: string }
>(
  'comments',
  2 * 60 * 1000, // 2 minutes stale time for comments
  10 * 60 * 1000 // 10 minutes cache time
);

// Extend with comments-specific methods
const commentsKeysExtension = {
  ...commentsQueryKeys,

  // Comments for a specific item
  forItem: {
    all: (itemId: string) => commentsQueryKeys.custom('item', itemId),
    list: (itemId: string, params?: PaginationParams) => 
      commentsQueryKeys.custom('item', itemId, KeySuffix.LIST, params || {}),
    count: (itemId: string) => 
      commentsQueryKeys.custom('item', itemId, KeySuffix.COUNT),
  },

  // Comment operations
  operations: {
    like: (commentId: string) => 
      commentsQueryKeys.custom(KeySuffix.DETAIL, commentId, 'like'),
    unlike: (commentId: string) => 
      commentsQueryKeys.custom(KeySuffix.DETAIL, commentId, 'unlike'),
    pin: (commentId: string) => 
      commentsQueryKeys.custom(KeySuffix.DETAIL, commentId, 'pin'),
    unpin: (commentId: string) => 
      commentsQueryKeys.custom(KeySuffix.DETAIL, commentId, 'unpin'),
    report: (commentId: string) => 
      commentsQueryKeys.custom(KeySuffix.DETAIL, commentId, 'report'),
  },

  // Thread/reply operations
  thread: {
    all: (parentCommentId: string) => 
      commentsQueryKeys.custom('thread', parentCommentId),
    replies: (parentCommentId: string, params?: PaginationParams) => 
      commentsQueryKeys.custom('thread', parentCommentId, 'replies', params || {}),
  },

  // Special comment types
  types: {
    pinned: () => commentsQueryKeys.custom('type', 'pinned'),
    reported: () => commentsQueryKeys.custom('type', 'reported'),
    verified: () => commentsQueryKeys.custom('type', 'verified'),
  },
};

export const commentKeys = commentsKeysExtension;

export type CommentQueryKeys = typeof commentKeys;

export default commentKeys;
