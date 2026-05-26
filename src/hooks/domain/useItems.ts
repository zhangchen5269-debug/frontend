import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { itemsService } from '@/api';
import { useToastStore } from '@/store';
import { itemKeys } from '@/query-keys';
import { useQueryUtils, useOptimisticUpdate } from '@/hooks/infrastructure/useQueryUtils';
import { createBookmarkOptimisticUpdate } from '@/query-keys/optimisticUpdates';
import type {
  Item,
  ItemCreateRequest,
  ItemUpdateRequest,
  ItemSearchParams,
} from '@/types/item';
import type { PaginationParams, ApiError } from '@/types/api';

export const useItems = (params?: ItemSearchParams & PaginationParams) => {
  return useQuery({
    queryKey: itemKeys.list(params || {}),
    queryFn: async () => {
      const response = await itemsService.getItems(params);
      return response.data;
    },
    staleTime: 2 * 60 * 1000,
  });
};

export const useInfiniteItems = (params?: ItemSearchParams & PaginationParams) => {
  return useInfiniteQuery({
    queryKey: itemKeys.infiniteLists(),
    queryFn: async ({ pageParam }) => {
      const response = await itemsService.getItems({ ...params, page: pageParam });
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.hasNextPage) {
        return lastPage.pagination.nextPage;
      }
      return undefined;
    },
  });
};

export const useItem = (itemId: string) => {
  return useQuery({
    queryKey: itemKeys.detail(itemId),
    queryFn: async () => {
      const response = await itemsService.getItem(itemId);
      return response.data;
    },
    enabled: !!itemId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateItem = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async (request: ItemCreateRequest) => {
      const response = await itemsService.createItem(request);
      return response.data;
    },
    onSuccess: () => {
      invalidator.items.invalidateMyItems();
      addToast({
        type: 'success',
        title: 'Item created',
        message: 'Your item has been posted successfully.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Creation failed',
        message: error.message || 'Could not create item',
      });
    },
  });
};

export const useUpdateItem = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({ itemId, request }: { itemId: string; request: ItemUpdateRequest }) => {
      const response = await itemsService.updateItem(itemId, request);
      return response.data;
    },
    onSuccess: (data) => {
      invalidator.items.invalidateItem(data.id);
      addToast({
        type: 'success',
        title: 'Item updated',
        message: 'Your item has been updated successfully.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Update failed',
        message: error.message || 'Could not update item',
      });
    },
  });
};

export const useDeleteItem = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async (itemId: string) => {
      await itemsService.deleteItem(itemId);
    },
    onSuccess: () => {
      invalidator.items.invalidateMyItems();
      invalidator.items.invalidateAllItems();
      addToast({
        type: 'success',
        title: 'Item deleted',
        message: 'Your item has been deleted.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Delete failed',
        message: error.message || 'Could not delete item',
      });
    },
  });
};

export const useMyItems = (params?: PaginationParams) => {
  return useQuery({
    queryKey: itemKeys.my.list(params),
    queryFn: async () => {
      const response = await itemsService.getMyItems(params);
      return response.data;
    },
    enabled: true,
    staleTime: 2 * 60 * 1000,
  });
};

export const useClaimItem = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async (itemId: string) => {
      const response = await itemsService.claimItem(itemId);
      return response.data;
    },
    onSuccess: (data) => {
      invalidator.items.invalidateItem(data.id);
      addToast({
        type: 'success',
        title: 'Item claimed',
        message: 'You have claimed this item.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Claim failed',
        message: error.message || 'Could not claim item',
      });
    },
  });
};

export const useUnclaimItem = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async (itemId: string) => {
      const response = await itemsService.unclaimItem(itemId);
      return response.data;
    },
    onSuccess: (data) => {
      invalidator.items.invalidateItem(data.id);
      addToast({
        type: 'info',
        title: 'Claim removed',
        message: 'Your claim has been removed.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not remove claim',
      });
    },
  });
};

export const useResolveItem = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({
      itemId,
      request,
    }: {
      itemId: string;
      request: { resolutionType: 'returned' | 'claimed' | 'other'; notes?: string };
    }) => {
      const response = await itemsService.resolveItem(itemId, request);
      return response.data;
    },
    onSuccess: (data) => {
      invalidator.items.invalidateItem(data.id);
      invalidator.items.invalidateMyItems();
      addToast({
        type: 'success',
        title: 'Item resolved',
        message: 'This item has been marked as resolved.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Resolution failed',
        message: error.message || 'Could not resolve item',
      });
    },
  });
};

export const useCloseItem = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({ itemId, reason }: { itemId: string; reason?: string }) => {
      const response = await itemsService.closeItem(itemId, { reason });
      return response.data;
    },
    onSuccess: (data) => {
      invalidator.items.invalidateItem(data.id);
      invalidator.items.invalidateMyItems();
      addToast({
        type: 'success',
        title: 'Item closed',
        message: 'This item has been closed.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not close item',
      });
    },
  });
};

export const useReopenItem = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async (itemId: string) => {
      const response = await itemsService.reopenItem(itemId);
      return response.data;
    },
    onSuccess: (data) => {
      invalidator.items.invalidateItem(data.id);
      invalidator.items.invalidateMyItems();
      addToast({
        type: 'success',
        title: 'Item reopened',
        message: 'This item has been reopened.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not reopen item',
      });
    },
  });
};

export const useBookmarkItem = () => {
  const client = useQueryClient();
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();
  const optimisticUpdate = createBookmarkOptimisticUpdate(client, itemKeys.details(), itemKeys.bookmarks.all());

  return useMutation({
    mutationFn: async (itemId: string) => {
      await itemsService.bookmarkItem(itemId);
    },
    onMutate: async (itemId) => {
      await client.cancelQueries({ queryKey: itemKeys.detail(itemId) });
      const previousItem = client.getQueryData<Item>(itemKeys.detail(itemId));
      
      if (previousItem) {
        client.setQueryData<Item>(itemKeys.detail(itemId), {
          ...previousItem,
          isBookmarked: true,
        });
      }
      
      return { previousItem };
    },
    onError: (error: ApiError, itemId, context) => {
      if (context?.previousItem) {
        client.setQueryData(itemKeys.detail(itemId), context.previousItem);
      }
      addToast({
        type: 'error',
        title: 'Bookmark failed',
        message: error.message || 'Could not bookmark item',
      });
    },
    onSettled: (data, error, itemId) => {
      invalidator.items.invalidateItem(itemId);
      invalidator.items.invalidateBookmarks();
    },
  });
};

export const useUnbookmarkItem = () => {
  const client = useQueryClient();
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async (itemId: string) => {
      await itemsService.unbookmarkItem(itemId);
    },
    onMutate: async (itemId) => {
      await client.cancelQueries({ queryKey: itemKeys.detail(itemId) });
      const previousItem = client.getQueryData<Item>(itemKeys.detail(itemId));
      
      if (previousItem) {
        client.setQueryData<Item>(itemKeys.detail(itemId), {
          ...previousItem,
          isBookmarked: false,
        });
      }
      
      return { previousItem };
    },
    onError: (error: ApiError, itemId, context) => {
      if (context?.previousItem) {
        client.setQueryData(itemKeys.detail(itemId), context.previousItem);
      }
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not remove bookmark',
      });
    },
    onSettled: (data, error, itemId) => {
      invalidator.items.invalidateItem(itemId);
      invalidator.items.invalidateBookmarks();
    },
  });
};

export const useBookmarks = (params?: PaginationParams) => {
  return useQuery({
    queryKey: itemKeys.bookmarks.list(params),
    queryFn: async () => {
      const response = await itemsService.getBookmarks(params);
      return response.data;
    },
    staleTime: 2 * 60 * 1000,
  });
};

export const useSimilarItems = (itemId: string) => {
  return useQuery({
    queryKey: itemKeys.similar.forItem(itemId),
    queryFn: async () => {
      const response = await itemsService.getSimilarItems(itemId);
      return response.data;
    },
    enabled: !!itemId,
    staleTime: 10 * 60 * 1000,
  });
};

export const useMatchingItems = () => {
  return useQuery({
    queryKey: itemKeys.matching.all(),
    queryFn: async () => {
      const response = await itemsService.getMatchingItems();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useSearchItems = (params: ItemSearchParams) => {
  return useQuery({
    queryKey: itemKeys.search(params),
    queryFn: async () => {
      const response = await itemsService.searchItems(params);
      return response.data;
    },
    staleTime: 2 * 60 * 1000,
  });
};

export const useUploadItemImages = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({ itemId, files }: { itemId: string; files: File[] }) => {
      const response = await itemsService.uploadItemImages(itemId, files);
      return response.data;
    },
    onSuccess: (data, variables) => {
      invalidator.items.invalidateItem(variables.itemId);
      addToast({
        type: 'success',
        title: 'Images uploaded',
        message: 'Your images have been uploaded.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Upload failed',
        message: error.message || 'Could not upload images',
      });
    },
  });
};

export const useDeleteItemImage = () => {
  const { invalidator } = useQueryUtils();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({ itemId, imageId }: { itemId: string; imageId: string }) => {
      await itemsService.deleteItemImage(itemId, imageId);
    },
    onSuccess: (data, variables) => {
      invalidator.items.invalidateItem(variables.itemId);
      addToast({
        type: 'success',
        title: 'Image deleted',
        message: 'The image has been removed.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Delete failed',
        message: error.message || 'Could not delete image',
      });
    },
  });
};
