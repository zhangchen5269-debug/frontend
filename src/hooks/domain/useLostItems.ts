import { useState, useCallback, useMemo } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { itemsService } from '@/api'
import { itemKeys } from '@/query-keys'
import { useToastStore } from '@/store'
import type { Item, ItemSearchParams, ItemStatus, ItemType } from '@/types/item'
import type { PaginationParams, ApiError } from '@/types/api'

export interface UseLostItemsOptions {
  type?: ItemType
  initialFilters?: Partial<ItemSearchParams>
  staleTime?: number
}

export interface UseLostItemsReturn {
  items: Item[]
  isLoading: boolean
  isFetching: boolean
  isFetchingNextPage: boolean
  hasNextPage: boolean | undefined
  fetchNextPage: () => void
  refetch: () => void
  filters: ItemSearchParams
  setFilters: (filters: Partial<ItemSearchParams>) => void
  resetFilters: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  totalCount: number
}

export function useLostItems(options: UseLostItemsOptions = {}): UseLostItemsReturn {
  const { type = 'lost', initialFilters = {}, staleTime = 2 * 60 * 1000 } = options
  
  const [filters, setFiltersState] = useState<ItemSearchParams>({
    type,
    sortBy: 'createdAt',
    sortOrder: 'desc',
    limit: 20,
    ...initialFilters,
  })

  const [searchQuery, setSearchQuery] = useState(initialFilters.q || '')

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: itemKeys.infiniteLists(),
    queryFn: async ({ pageParam = 1 }) => {
      const response = await itemsService.getItems({
        ...filters,
        page: pageParam,
        q: searchQuery || undefined,
      })
      return response.data
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.hasNextPage) {
        return lastPage.pagination.nextPage
      }
      return undefined
    },
    staleTime,
  })

  const setFilters = useCallback((newFilters: Partial<ItemSearchParams>) => {
    setFiltersState((prev) => ({
      ...prev,
      ...newFilters,
    }))
  }, [])

  const resetFilters = useCallback(() => {
    setFiltersState({
      type,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      limit: 20,
    })
    setSearchQuery('')
  }, [type])

  const items = useMemo(() => {
    return data?.pages.flatMap((page) => page.items) || []
  }, [data])

  const totalCount = data?.pages[0]?.pagination.totalItems || 0

  return {
    items,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    filters,
    setFilters,
    resetFilters,
    searchQuery,
    setSearchQuery,
    totalCount,
  }
}

export function useLostItemsActions(itemId: string) {
  const queryClient = useQueryClient()
  const { addToast } = useToastStore()

  const invalidateItem = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: itemKeys.detail(itemId) })
    queryClient.invalidateQueries({ queryKey: itemKeys.infiniteLists() })
    queryClient.invalidateQueries({ queryKey: itemKeys.my.all() })
  }, [queryClient, itemId])

  return { invalidateItem }
}

export function useClaimItem() {
  const queryClient = useQueryClient()
  const { addToast } = useToastStore()

  return useMutation({
    mutationFn: async (itemId: string) => {
      const response = await itemsService.claimItem(itemId)
      return response.data
    },
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: itemKeys.infiniteLists() })
      
      const previousData = queryClient.getQueriesData({ queryKey: itemKeys.infiniteLists() })
      
      queryClient.setQueriesData({ queryKey: itemKeys.infiniteLists() }, (old: any) => {
        if (!old) return old
        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            items: page.items.map((item: Item) =>
              item.id === itemId
                ? { ...item, status: 'in_progress' as ItemStatus, claimedById: 'current-user' }
                : item
            ),
          })),
        }
      })

      return { previousData }
    },
    onSuccess: (data) => {
      addToast({
        type: 'success',
        title: '认领成功',
        message: '您已成功认领该物品',
      })
    },
    onError: (error: ApiError, itemId, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      addToast({
        type: 'error',
        title: '认领失败',
        message: error.message || '无法认领该物品',
      })
    },
    onSettled: (data, error, itemId) => {
      queryClient.invalidateQueries({ queryKey: itemKeys.infiniteLists() })
      queryClient.invalidateQueries({ queryKey: itemKeys.detail(itemId) })
    },
  })
}

export function useBookmarkItem() {
  const queryClient = useQueryClient()
  const { addToast } = useToastStore()

  return useMutation({
    mutationFn: async (itemId: string) => {
      await itemsService.bookmarkItem(itemId)
    },
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: itemKeys.infiniteLists() })
      
      const previousData = queryClient.getQueriesData({ queryKey: itemKeys.infiniteLists() })
      
      queryClient.setQueriesData({ queryKey: itemKeys.infiniteLists() }, (old: any) => {
        if (!old) return old
        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            items: page.items.map((item: Item) =>
              item.id === itemId
                ? { ...item, isBookmarked: true, bookmarkCount: item.bookmarkCount + 1 }
                : item
            ),
          })),
        }
      })

      return { previousData }
    },
    onError: (error: ApiError, itemId, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      addToast({
        type: 'error',
        title: '收藏失败',
        message: error.message || '无法收藏该物品',
      })
    },
    onSettled: (data, error, itemId) => {
      queryClient.invalidateQueries({ queryKey: itemKeys.infiniteLists() })
      queryClient.invalidateQueries({ queryKey: itemKeys.bookmarks.all() })
    },
  })
}

export function useUnbookmarkItem() {
  const queryClient = useQueryClient()
  const { addToast } = useToastStore()

  return useMutation({
    mutationFn: async (itemId: string) => {
      await itemsService.unbookmarkItem(itemId)
    },
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: itemKeys.infiniteLists() })
      
      const previousData = queryClient.getQueriesData({ queryKey: itemKeys.infiniteLists() })
      
      queryClient.setQueriesData({ queryKey: itemKeys.infiniteLists() }, (old: any) => {
        if (!old) return old
        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            items: page.items.map((item: Item) =>
              item.id === itemId
                ? { ...item, isBookmarked: false, bookmarkCount: Math.max(0, item.bookmarkCount - 1) }
                : item
            ),
          })),
        }
      })

      return { previousData }
    },
    onError: (error: ApiError, itemId, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      addToast({
        type: 'error',
        title: '取消收藏失败',
        message: error.message || '无法取消收藏该物品',
      })
    },
    onSettled: (data, error, itemId) => {
      queryClient.invalidateQueries({ queryKey: itemKeys.infiniteLists() })
      queryClient.invalidateQueries({ queryKey: itemKeys.bookmarks.all() })
    },
  })
}
