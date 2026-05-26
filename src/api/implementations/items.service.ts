import { axiosInstance, createFormData } from '@/api/http';
import type {
  ApiSuccessResponse,
  ApiPaginatedResponse,
  PaginationParams,
} from '@/types/api';
import type {
  ItemsService,
} from '@/api/services';
import type {
  Item,
  ItemCreateRequest,
  ItemUpdateRequest,
  ItemSearchParams,
  SimilarItem,
  MatchItem,
} from '@/types/item';

export const itemsService: ItemsService = {
  async getItems(
    params?: ItemSearchParams & PaginationParams
  ): Promise<ApiPaginatedResponse<Item>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Item>>('/items', {
      params,
    });
    return response.data;
  },

  async getItem(itemId: string): Promise<ApiSuccessResponse<Item>> {
    const response = await axiosInstance.get<ApiSuccessResponse<Item>>(`/items/${itemId}`);
    return response.data;
  },

  async createItem(request: ItemCreateRequest): Promise<ApiSuccessResponse<Item>> {
    const formData = createFormData(request as any);
    const response = await axiosInstance.post<ApiSuccessResponse<Item>>('/items', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async updateItem(
    itemId: string,
    request: ItemUpdateRequest
  ): Promise<ApiSuccessResponse<Item>> {
    const hasFiles = request.imagesToAdd && request.imagesToAdd.length > 0;
    
    if (hasFiles) {
      const formData = createFormData(request as any);
      const response = await axiosInstance.patch<ApiSuccessResponse<Item>>(
        `/items/${itemId}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    }

    const response = await axiosInstance.patch<ApiSuccessResponse<Item>>(
      `/items/${itemId}`,
      request
    );
    return response.data;
  },

  async deleteItem(itemId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>(`/items/${itemId}`);
    return response.data;
  },

  async getMyItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Item>>('/items/my', {
      params,
    });
    return response.data;
  },

  async getMyLostItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Item>>('/items/my/lost', {
      params,
    });
    return response.data;
  },

  async getMyFoundItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Item>>('/items/my/found', {
      params,
    });
    return response.data;
  },

  async getResolvedItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Item>>('/items/my/resolved', {
      params,
    });
    return response.data;
  },

  async claimItem(itemId: string): Promise<ApiSuccessResponse<Item>> {
    const response = await axiosInstance.post<ApiSuccessResponse<Item>>(`/items/${itemId}/claim`);
    return response.data;
  },

  async unclaimItem(itemId: string): Promise<ApiSuccessResponse<Item>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<Item>>(`/items/${itemId}/claim`);
    return response.data;
  },

  async resolveItem(
    itemId: string,
    request: {
      resolutionType: 'returned' | 'claimed' | 'other';
      notes?: string;
    }
  ): Promise<ApiSuccessResponse<Item>> {
    const response = await axiosInstance.post<ApiSuccessResponse<Item>>(
      `/items/${itemId}/resolve`,
      request
    );
    return response.data;
  },

  async closeItem(
    itemId: string,
    request?: { reason?: string }
  ): Promise<ApiSuccessResponse<Item>> {
    const response = await axiosInstance.post<ApiSuccessResponse<Item>>(
      `/items/${itemId}/close`,
      request
    );
    return response.data;
  },

  async reopenItem(itemId: string): Promise<ApiSuccessResponse<Item>> {
    const response = await axiosInstance.post<ApiSuccessResponse<Item>>(`/items/${itemId}/reopen`);
    return response.data;
  },

  async bookmarkItem(itemId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      `/items/${itemId}/bookmark`
    );
    return response.data;
  },

  async unbookmarkItem(itemId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>(
      `/items/${itemId}/bookmark`
    );
    return response.data;
  },

  async getBookmarks(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Item>>('/items/bookmarks', {
      params,
    });
    return response.data;
  },

  async getSimilarItems(itemId: string): Promise<ApiSuccessResponse<SimilarItem[]>> {
    const response = await axiosInstance.get<ApiSuccessResponse<SimilarItem[]>>(
      `/items/${itemId}/similar`
    );
    return response.data;
  },

  async getMatchingItems(): Promise<ApiSuccessResponse<MatchItem[]>> {
    const response = await axiosInstance.get<ApiSuccessResponse<MatchItem[]>>('/items/matching');
    return response.data;
  },

  async searchItems(request: ItemSearchParams): Promise<ApiPaginatedResponse<Item>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Item>>('/items/search', {
      params: request,
    });
    return response.data;
  },

  async uploadItemImages(
    itemId: string,
    files: File[]
  ): Promise<ApiSuccessResponse<{ images: any[] }>> {
    const formData = createFormData({ files } as any);
    const response = await axiosInstance.post<ApiSuccessResponse<{ images: any[] }>>(
      `/items/${itemId}/images`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  async deleteItemImage(itemId: string, imageId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>(
      `/items/${itemId}/images/${imageId}`
    );
    return response.data;
  },
};
