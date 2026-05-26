import { QueryClient, QueryKey, UseMutationOptions } from '@tanstack/react-query';
import type { ApiError } from '@/types/api';

/**
 * Optimistic Update Context
 */
export interface OptimisticUpdateContext<TData> {
  previousData: TData | undefined;
  queryKey: QueryKey;
}

/**
 * Optimistic Update Options
 */
export interface OptimisticUpdateOptions<TData, TVariables> {
  queryKey: QueryKey;
  updateFn: (oldData: TData | undefined, variables: TVariables) => TData;
  onErrorRollback?: boolean;
}

/**
 * Optimistic Update Result
 */
export interface OptimisticUpdateResult<TData> {
  previousData: TData | undefined;
  rollback: () => void;
  commit: () => void;
}

/**
 * Optimistic Update Helper Class
 */
export class OptimisticUpdate {
  private client: QueryClient;

  constructor(client: QueryClient) {
    this.client = client;
  }

  /**
   * Perform an optimistic update
   */
  perform = <TData, TVariables>(
    options: OptimisticUpdateOptions<TData, TVariables>,
    variables: TVariables
  ): OptimisticUpdateResult<TData> => {
    const { queryKey, updateFn, onErrorRollback = true } = options;

    const previousData = this.client.getQueryData<TData>(queryKey);

    this.client.setQueryData<TData>(queryKey, (oldData) => 
      updateFn(oldData, variables)
    );

    return {
      previousData,
      rollback: () => {
        if (onErrorRollback) {
          this.client.setQueryData<TData>(queryKey, previousData);
        }
      },
      commit: () => {
        this.client.invalidateQueries({ queryKey });
      },
    };
  };

  /**
   * Create mutation options with optimistic update
   */
  createMutationOptions = <TData, TVariables, TError = ApiError, TContext = unknown>(
    options: OptimisticUpdateOptions<TData, TVariables>
  ): UseMutationOptions<TData, TError, TVariables, OptimisticUpdateContext<TData>> => {
    return {
      onMutate: async (variables) => {
        await this.client.cancelQueries({ queryKey: options.queryKey });
        const result = this.perform(options, variables);
        return {
          previousData: result.previousData,
          queryKey: options.queryKey,
        } as TContext;
      },
      onError: (error, variables, context) => {
        const ctx = context as OptimisticUpdateContext<TData>;
        if (ctx?.previousData) {
          this.client.setQueryData(options.queryKey, ctx.previousData);
        }
      },
      onSettled: () => {
        this.client.invalidateQueries({ queryKey: options.queryKey });
      },
    };
  };
}

/**
 * Create an optimistic update helper instance
 */
export function createOptimisticUpdate(client: QueryClient): OptimisticUpdate {
  return new OptimisticUpdate(client);
}

/**
 * Helper for list updates (add item to list)
 */
export function createListOptimisticUpdate<TItem>(
  client: QueryClient,
  queryKey: QueryKey
) {
  return createOptimisticUpdate(client).createMutationOptions<
    TItem,
    unknown
  >({
    queryKey,
    updateFn: (oldData, newItem) => {
      if (!oldData) return newItem;
      const oldList = Array.isArray(oldData) ? oldData : 
        (oldData as { items?: TItem[] })?.items || [];
      if (Array.isArray(oldData)) {
        return [newItem, ...oldList];
      }
      return {
        ...(oldData as object),
        items: [newItem, ...oldList],
      };
    },
  });
}

/**
 * Helper for detail updates (update single item)
 */
export function createDetailOptimisticUpdate<TItem>(
  client: QueryClient,
  queryKey: QueryKey,
  updateField: keyof TItem = 'id'
) {
  return createOptimisticUpdate(client).createMutationOptions<
    TItem,
    Partial<TItem> & { id: string }
  >({
    queryKey,
    updateFn: (oldData, updates) => {
      if (!oldData) return undefined;
      
      if (Array.isArray(oldData)) {
        return oldData.map(item => {
          if (typeof item === 'object' && item !== null && 
              (item as any)[updateField] === updates.id) {
            return { ...item, ...updates };
          }
          return item;
        });
      }
      
      const oldItem = oldData as TItem;
      if (typeof oldItem === 'object' && oldItem !== null && 
          (oldItem as any)[updateField] === updates.id) {
        return { ...oldItem, ...updates };
      }
      
      return oldData;
    },
  });
}

/**
 * Helper for delete updates (remove item from list)
 */
export function createDeleteOptimisticUpdate<TItem>(
  client: QueryClient,
  queryKey: QueryKey,
  idField: keyof TItem = 'id'
) {
  return createOptimisticUpdate(client).createMutationOptions<
    void,
    { id: string }
  >({
    queryKey,
    updateFn: (oldData, { id }) => {
      if (!oldData) return undefined;
      
      if (Array.isArray(oldData)) {
        return oldData.filter(item => {
          return typeof item === 'object' && item !== null && 
            (item as any)[idField] !== id;
        });
      }
      
      const oldObj = oldData as { items?: TItem[] };
      if (oldObj?.items) {
        return {
          ...oldObj,
          items: oldObj.items.filter(item => 
            (item as any)[idField] !== id
          ),
        };
      }
      
      return oldData;
    },
  });
}

/**
 * Helper for like/dislike updates
 */
export function createToggleOptimisticUpdate<TItem>(
  client: QueryClient,
  queryKey: QueryKey,
  likeField: keyof TItem = 'hasLiked',
  countField: keyof TItem = 'likeCount'
) {
  return createOptimisticUpdate(client).createMutationOptions<
    TItem,
    { id: string; action: 'like' | 'unlike' }
  >({
    queryKey,
    updateFn: (oldData, { id, action }) => {
      if (!oldData) return undefined;
      
      const mutateItem = (item: TItem): TItem => {
        if (typeof item !== 'object' || item === null) return item;
        
        if ((item as any).id !== id) return item;
        
        const hasLiked = action === 'like';
        const currentCount = Number((item as any)[countField]) || 0;
        
        return {
          ...item,
          [likeField]: hasLiked,
          [countField]: hasLiked ? currentCount + 1 : Math.max(0, currentCount - 1),
        };
      };

      if (Array.isArray(oldData)) {
        return oldData.map(mutateItem);
      }

      return mutateItem(oldData);
    },
  });
}

/**
 * Helper for bookmark/unbookmark updates
 */
export function createBookmarkOptimisticUpdate<TItem>(
  client: QueryClient,
  itemQueryKey: QueryKey,
  bookmarkQueryKey: QueryKey,
  idField: keyof TItem = 'id'
) {
  const optimisticUpdate = createOptimisticUpdate(client);
  
  return {
    like: optimisticUpdate.createMutationOptions<TItem, { id: string }>({
      queryKey: itemQueryKey,
      updateFn: (oldData, { id }) => {
        if (!oldData) return undefined;
        
        const addBookmarkToItem = (item: TItem): TItem => {
          if (typeof item !== 'object' || item === null || (item as any).id !== id) return item;
          return { ...item, isBookmarked: true };
        };

        if (Array.isArray(oldData)) {
          return oldData.map(addBookmarkToItem);
        }

        return addBookmarkToItem(oldData);
      },
    }),
    
    unlike: optimisticUpdate.createMutationOptions<TItem, { id: string }>({
      queryKey: itemQueryKey,
      updateFn: (oldData, { id }) => {
        if (!oldData) return undefined;
        
        const removeBookmarkFromItem = (item: TItem): TItem => {
          if (typeof item !== 'object' || item === null || (item as any).id !== id) return item;
          return { ...item, isBookmarked: false };
        };

        if (Array.isArray(oldData)) {
          return oldData.map(removeBookmarkFromItem);
        }

        return removeBookmarkFromItem(oldData);
      },
    }),
  };
}

export default {
  OptimisticUpdate,
  createOptimisticUpdate,
  createListOptimisticUpdate,
  createDetailOptimisticUpdate,
  createDeleteOptimisticUpdate,
  createToggleOptimisticUpdate,
  createBookmarkOptimisticUpdate,
};
