import { QueryClient, QueryKey } from '@tanstack/react-query';
import { authKeys, itemKeys, commentKeys, notificationKeys, isQueryKeyMatch } from './index';
import type { Item, ItemSearchParams } from '@/types/item';
import type { Comment } from '@/types/comment';
import type { Notification } from '@/types/notification';
import type { PaginationParams } from '@/types/api';

/**
 * Invalidation Strategy Enum
 */
export enum InvalidationStrategy {
  EXACT = 'exact',
  PREFIX = 'prefix',
  ALL = 'all',
}

/**
 * Invalidation Options
 */
export interface InvalidationOptions {
  strategy?: InvalidationStrategy;
  refetchType?: 'active' | 'inactive' | 'all';
}

/**
 * Query Invalidation Result
 */
export interface InvalidationResult {
  success: boolean;
  invalidatedKeys: number;
  invalidatedQueries: string[];
}

/**
 * Query Invalidator Service
 */
export class QueryInvalidator {
  private client: QueryClient;

  constructor(client: QueryClient) {
    this.client = client;
  }

  /**
   * Generic invalidation by query key
   */
  invalidateByKey = (
    key: QueryKey,
    options: InvalidationOptions = { strategy: InvalidationStrategy.EXACT }
  ): InvalidationResult => {
    const invalidatedQueries: string[] = [];
    const queryCache = this.client.getQueryCache();
    const queries = queryCache.findAll();

    for (const query of queries) {
      let shouldInvalidate = false;
      
      switch (options.strategy) {
        case InvalidationStrategy.EXACT:
          shouldInvalidate = isQueryKeyMatch(key, query.queryKey);
          break;
        case InvalidationStrategy.PREFIX:
          shouldInvalidate = isQueryKeyMatch(key.slice(0, 2), query.queryKey);
          break;
        case InvalidationStrategy.ALL:
          shouldInvalidate = isQueryKeyMatch(key.slice(0, 1), query.queryKey);
          break;
      }

      if (shouldInvalidate) {
        this.client.invalidateQueries({ 
          queryKey: query.queryKey });
        invalidatedQueries.push(query.queryKey.join(':'));
      }
    }

    return {
      success: true,
      invalidatedKeys: invalidatedQueries.length,
      invalidatedQueries,
    };
  };

  /**
   * Auth-related invalidations
   */
  auth = {
    /**
     * Invalidate user profile and related auth queries
     */
    invalidateProfile = (): InvalidationResult => {
      return this.invalidateByKey(authKeys.profile(), {
        strategy: InvalidationStrategy.PREFIX,
      });
    },

    /**
     * Invalidate auth-related queries on login/logout
     */
    invalidateAllAuth = (): InvalidationResult => {
      return this.invalidateByKey(authKeys.all(), {
        strategy: InvalidationStrategy.ALL,
      });
    },

    /**
     * Invalidate user-related queries
     */
    invalidateAvatar = (): InvalidationResult => {
      return this.invalidateByKey(authKeys.avatar.all(), {
        strategy: InvalidationStrategy.PREFIX,
      });
    },
  };

  /**
   * Items-related invalidations
   */
  items = {
    /**
     * Invalidate item lists (all item-related queries)
     */
    invalidateAllItems = (): InvalidationResult => {
      return this.invalidateByKey(itemKeys.all(), {
        strategy: InvalidationStrategy.ALL,
      });
    },

    /**
     * Invalidate a specific item and related queries
     */
    invalidateItem = (itemId: string): InvalidationResult => {
      const results: InvalidationResult[] = [];
      results.push(this.invalidateByKey(itemKeys.detail(itemId), { 
        strategy: InvalidationStrategy.PREFIX }));
      results.push(this.invalidateByKey(itemKeys.similar.forItem(itemId), {
        strategy: InvalidationStrategy.PREFIX }));
      
      return {
        success: true,
        invalidatedKeys: results.reduce((sum, r) => sum + r.invalidatedKeys, 0),
        invalidatedQueries: results.flatMap(r => r.invalidatedQueries),
      };
    },

    /**
     * Invalidate all item lists
     */
    invalidateItemLists = (filters?: ItemSearchParams & PaginationParams): InvalidationResult => {
      if (filters) {
        return this.invalidateByKey(itemKeys.list(filters), {
          strategy: InvalidationStrategy.PREFIX,
        });
      }
      return this.invalidateByKey(itemKeys.lists(), {
        strategy: InvalidationStrategy.ALL,
      });
    },

    /**
     * Invalidate my items
     */
    invalidateMyItems = (): InvalidationResult => {
      return this.invalidateByKey(itemKeys.my.all(), {
        strategy: InvalidationStrategy.ALL,
      });
    },

    /**
     * Invalidate bookmarks
     */
    invalidateBookmarks = (): InvalidationResult => {
      return this.invalidateByKey(itemKeys.bookmarks.all(), {
        strategy: InvalidationStrategy.ALL,
      });
    },

    /**
     * Invalidate search results
     */
    invalidateSearch = (): InvalidationResult => {
      return this.invalidateByKey(itemKeys.searches(), {
        strategy: InvalidationStrategy.ALL,
      });
    },
  };

  /**
   * Comments-related invalidations
   */
  comments = {
    /**
     * Invalidate all comments
     */
    invalidateAllComments = (): InvalidationResult => {
      return this.invalidateByKey(commentKeys.all(), {
        strategy: InvalidationStrategy.ALL,
      });
    },

    /**
     * Invalidate comments for a specific item
     */
    invalidateCommentsForItem = (itemId: string): InvalidationResult => {
      return this.invalidateByKey(commentKeys.forItem.all(itemId), {
        strategy: InvalidationStrategy.ALL,
      });
    },

    /**
     * Invalidate a specific comment
     */
    invalidateComment = (commentId: string, itemId: string): InvalidationResult => {
      const results: InvalidationResult[] = [];
      results.push(this.invalidateByKey(commentKeys.detail(commentId), {
        strategy: InvalidationStrategy.PREFIX,
      }));
      results.push(this.invalidateByKey(commentKeys.forItem.all(itemId), {
        strategy: InvalidationStrategy.PREFIX,
      }));
      
      return {
        success: true,
        invalidatedKeys: results.reduce((sum, r) => sum + r.invalidatedKeys, 0),
        invalidatedQueries: results.flatMap(r => r.invalidatedQueries),
      };
    },
  };

  /**
   * Notifications-related invalidations
   */
  notifications = {
    /**
     * Invalidate all notifications
     */
    invalidateAllNotifications = (): InvalidationResult => {
      return this.invalidateByKey(notificationKeys.all(), {
        strategy: InvalidationStrategy.ALL,
      });
    },

    /**
     * Invalidate notification list
     */
    invalidateNotificationList = (): InvalidationResult => {
      return this.invalidateByKey(notificationKeys.lists(), {
        strategy: InvalidationStrategy.PREFIX,
      });
    },

    /**
     * Invalidate unread count
     */
    invalidateUnreadCount = (): InvalidationResult => {
      return this.invalidateByKey(notificationKeys.unreadCount.all(), {
        strategy: InvalidationStrategy.PREFIX,
      });
    },
  };

  /**
   * Invalidate all queries (use carefully!)
   */
  invalidateEverything = (): InvalidationResult => {
    this.client.clear();
    return {
      success: true,
      invalidatedKeys: -1,
      invalidatedQueries: [],
    };
  };

  /**
   * Cancel all pending queries
   */
  cancelAllPending = (): void => {
    const queryCache = this.client.getQueryCache();
    const queries = queryCache.findAll();
    
    for (const query of queries) {
      this.client.cancelQueries({ queryKey: query.queryKey });
    }
  };

  /**
   * Remove specific query from cache
   */
  removeFromCache = (key: QueryKey): void => {
    this.client.removeQueries({ queryKey: key });
  };

  /**
   * Reset query to initial data
   */
  resetQuery = (key: QueryKey): void => {
    this.client.resetQueries({ queryKey: key });
  };
}

/**
 * Factory to create an invalidator instance
 */
export function createInvalidator(client: QueryClient): QueryInvalidator {
  return new QueryInvalidator(client);
}

export default QueryInvalidator;
