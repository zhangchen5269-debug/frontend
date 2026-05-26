import { useQueryClient } from '@tanstack/react-query';
import { QueryInvalidator, createInvalidator } from '@/query-keys/queryInvalidator';
import { OptimisticUpdate, createOptimisticUpdate } from '@/query-keys/optimisticUpdates';

/**
 * Hook to access query invalidator
 */
export function useQueryInvalidator(): QueryInvalidator {
  const client = useQueryClient();
  return createInvalidator(client);
}

/**
 * Hook to access optimistic update utilities
 */
export function useOptimisticUpdate(): OptimisticUpdate {
  const client = useQueryClient();
  return createOptimisticUpdate(client);
}

/**
 * Combined hook for both invalidator and optimistic updates
 */
export function useQueryUtils() {
  const client = useQueryClient();
  return {
    invalidator: createInvalidator(client),
    optimistic: createOptimisticUpdate(client),
    client,
  };
}

export default {
  useQueryInvalidator,
  useOptimisticUpdate,
  useQueryUtils,
};
