import { QueryKey, UseQueryOptions } from '@tanstack/react-query';
import type { ApiError } from '@/types/api';

/**
 * Query Key Builder Utility - Creates type-safe query key patterns
 */
export class QueryKeyBuilder<T extends readonly unknown[]> {
  private base: T;

  constructor(base: T) {
    this.base = base;
  }

  add<K extends readonly unknown[]>(...parts: K): QueryKeyBuilder<[...T, ...K]> {
    return new QueryKeyBuilder([...this.base, ...parts]);
  }

  addIf<K extends readonly unknown[]>(condition: boolean, ...parts: K): QueryKeyBuilder<T | [...T, ...K]> {
    if (condition) {
      return new QueryKeyBuilder([...this.base, ...parts]) as QueryKeyBuilder<[...T, ...K]>;
    }
    return this as unknown as QueryKeyBuilder<T | [...T, ...K]>;
  }

  build(): readonly [...T] {
    return this.base;
  }

  toString(): string {
    return this.base.join(':');
  }
}

/**
 * Helper function to create type-safe query keys
 */
export function queryKey<T extends readonly unknown[]>(...parts: T): QueryKeyBuilder<T> {
  return new QueryKeyBuilder(parts);
}

/**
 * List of standard key suffixes for consistent key naming
 */
export const KeySuffix = {
  ALL: 'all' as const,
  LIST: 'list' as const,
  INFINITE: 'infinite' as const,
  DETAIL: 'detail' as const,
  FILTERS: 'filters' as const,
  SEARCH: 'search' as const,
  COUNT: 'count' as const,
  META: 'meta' as const,
  SYNC: 'sync' as const,
  HISTORY: 'history' as const,
  RECOMMENDATIONS: 'recommendations' as const,
  SIMILAR: 'similar' as const,
  MATCHING: 'matching' as const,
  MY: 'my' as const,
  BOOKMARKS: 'bookmarks' as const,
};

/**
 * Query Key Factory - Base factory for creating consistent key patterns
 */
export class QueryKeyFactory<TEntity, TId = string, TFilters = unknown, TSearch = unknown> {
  readonly domain: readonly [string];
  readonly defaultStaleTime: number;
  readonly defaultCacheTime: number;

  constructor(
    domain: string,
    defaultStaleTime = 5 * 60 * 1000, // 5 minutes
    defaultCacheTime = 10 * 60 * 1000 // 10 minutes
  ) {
    this.domain = [domain];
    this.defaultStaleTime = defaultStaleTime;
    this.defaultCacheTime = defaultCacheTime;
  }

  /**
   * Base key for this entire domain - invalidates all queries in this domain
   */
  all = () => this.domain as const;

  /**
   * Keys for list operations
   */
  lists = () => queryKey(...this.domain, KeySuffix.LIST).build();
  list = (filters?: TFilters & { page?: number; limit?: number }) => 
    queryKey(...this.domain, KeySuffix.LIST, filters || {}).build();

  /**
   * Keys for infinite list operations
   */
  infiniteLists = () => queryKey(...this.domain, KeySuffix.INFINITE).build();
  infiniteList = (filters?: TFilters & { page?: number; limit?: number }) => 
    queryKey(...this.domain, KeySuffix.INFINITE, filters || {}).build();

  /**
   * Keys for detail operations
   */
  details = () => queryKey(...this.domain, KeySuffix.DETAIL).build();
  detail = (id: TId) => queryKey(...this.domain, KeySuffix.DETAIL, id).build();

  /**
   * Keys for search operations
   */
  searches = () => queryKey(...this.domain, KeySuffix.SEARCH).build();
  search = (params: TSearch) => queryKey(...this.domain, KeySuffix.SEARCH, params).build();

  /**
   * Keys for filter operations
   */
  filters = () => queryKey(...this.domain, KeySuffix.FILTERS).build();
  filtered = (filters: TFilters) => queryKey(...this.domain, KeySuffix.FILTERS, filters).build();

  /**
   * Generic composite key builder
   */
  custom = <T extends readonly unknown[]>(...parts: T) => 
    queryKey(...this.domain, ...parts).build();

  /**
   * Get default query options for this domain
   */
  getDefaultOptions = <TData = TEntity>(): Partial<UseQueryOptions<TData, ApiError>> => ({
    staleTime: this.defaultStaleTime,
    gcTime: this.defaultCacheTime,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    retry: 1,
  });
}

/**
 * Helper to create a query key factory
 */
export function createQueryKeyFactory<
  TEntity,
  TId = string,
  TFilters = unknown,
  TSearch = unknown
>(
  domain: string,
  defaultStaleTime = 5 * 60 * 1000,
  defaultCacheTime = 10 * 60 * 1000
) {
  return new QueryKeyFactory<TEntity, TId, TFilters, TSearch>(
    domain,
    defaultStaleTime,
    defaultCacheTime
  );
}

/**
 * Query Key Types for type-safe key handling
 */
export type QueryKeyPattern<T extends readonly unknown[]> = {
  readonly [K in T[number]]: K;
};

export type ExtractQueryKey<T> = T extends QueryKeyFactory<infer U, infer V, infer W, infer X> ?
  QueryKeyFactory<U, V, W, X> : never;

export type QueryKeyArray = readonly unknown[];

export type QueryKeyPart = string | number | boolean | object;

/**
 * Query Key Utilities
 */
export function isQueryKeyMatch(prefix: QueryKey, key: QueryKey): boolean {
  if (prefix.length > key.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (prefix[i] !== key[i]) return false;
  }
  return true;
}

export function getQueryKeyPrefix(key: QueryKey, levels = 1): QueryKey {
  return key.slice(0, levels);
}

export function serializeQueryKey(key: QueryKey): string {
  return key.map(part => {
    if (typeof part === 'object') {
      return JSON.stringify(part);
    }
    return String(part);
  }).join(':');
}

export function deserializeQueryKey(serialized: string): QueryKey {
  const parts = serialized.split(':');
  return parts.map(part => {
    try {
      return JSON.parse(part);
    } catch {
      return part;
    }
  });
}

export default {
  QueryKeyBuilder,
  queryKey,
  KeySuffix,
  QueryKeyFactory,
  createQueryKeyFactory,
  isQueryKeyMatch,
  getQueryKeyPrefix,
  serializeQueryKey,
  deserializeQueryKey,
};
