import { QueryKeyFactory, createQueryKeyFactory, KeySuffix, queryKey } from './queryKeyFactory';
import type { Item, ItemSearchParams } from '@/types/item';
import type { PaginationParams } from '@/types/api';

/**
 * Items Query Key Factory
 */
export const itemsQueryKeys = createQueryKeyFactory<
  Item,
  string,
  ItemSearchParams,
  ItemSearchParams
>(
  'items',
  2 * 60 * 1000, // 2 minutes stale time for lists
  10 * 60 * 1000 // 10 minutes cache time
);

// Extend with items-specific methods
const itemsKeysExtension = {
  ...itemsQueryKeys,

  // My items
  my: {
    all: () => itemsQueryKeys.custom(KeySuffix.MY),
    list: (params?: PaginationParams) => 
      itemsQueryKeys.custom(KeySuffix.MY, KeySuffix.LIST, params || {}),
    infinite: (params?: PaginationParams) => 
      itemsQueryKeys.custom(KeySuffix.MY, KeySuffix.INFINITE, params || {}),
  },

  // Bookmarks
  bookmarks: {
    all: () => itemsQueryKeys.custom(KeySuffix.BOOKMARKS),
    list: (params?: PaginationParams) => 
      itemsQueryKeys.custom(KeySuffix.BOOKMARKS, KeySuffix.LIST, params || {}),
  },

  // Similar items
  similar: {
    all: () => itemsQueryKeys.custom(KeySuffix.SIMILAR),
    forItem: (itemId: string) => 
      itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, KeySuffix.SIMILAR),
  },

  // Matching items
  matching: {
    all: () => itemsQueryKeys.custom(KeySuffix.MATCHING),
    list: () => itemsQueryKeys.custom(KeySuffix.MATCHING, KeySuffix.LIST),
  },

  // Item status operations
  status: {
    claim: (itemId: string) => itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, 'claim'),
    unclaim: (itemId: string) => itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, 'unclaim'),
    resolve: (itemId: string) => itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, 'resolve'),
    close: (itemId: string) => itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, 'close'),
    reopen: (itemId: string) => itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, 'reopen'),
  },

  // Item images
  images: {
    all: (itemId: string) => itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, 'images'),
    upload: (itemId: string) => 
      itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, 'images', 'upload'),
    delete: (itemId: string, imageId: string) => 
      itemsQueryKeys.custom(KeySuffix.DETAIL, itemId, 'images', 'delete', imageId),
  },

  // Item filters
  filterKeys: {
    category: (category: string) => itemsQueryKeys.custom('filter', 'category', category),
    type: (type: 'lost' | 'found') => itemsQueryKeys.custom('filter', 'type', type),
    status: (status: string) => itemsQueryKeys.custom('filter', 'status', status),
    location: (location: { city: string; state?: string }) => 
      itemsQueryKeys.custom('filter', 'location', location),
  },
};

export const itemKeys = itemsKeysExtension;

export type ItemQueryKeys = typeof itemKeys;

export default itemKeys;
