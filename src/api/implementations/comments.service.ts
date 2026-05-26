import { axiosInstance, createFormData } from '@/api/http';
import type {
  ApiSuccessResponse,
  ApiPaginatedResponse,
  PaginationParams,
} from '@/types/api';
import type {
  CommentsService,
} from '@/api/services';
import type {
  Comment,
  CommentCreateRequest,
  CommentUpdateRequest,
  CommentReportRequest,
} from '@/types/comment';

export const commentsService: CommentsService = {
  async getComments(
    itemId: string,
    params?: PaginationParams
  ): Promise<ApiPaginatedResponse<Comment>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<Comment>>(
      `/items/${itemId}/comments`,
      { params }
    );
    return response.data;
  },

  async getComment(commentId: string): Promise<ApiSuccessResponse<Comment>> {
    const response = await axiosInstance.get<ApiSuccessResponse<Comment>>(
      `/comments/${commentId}`
    );
    return response.data;
  },

  async createComment(request: CommentCreateRequest): Promise<ApiSuccessResponse<Comment>> {
    const hasFiles = request.images && request.images.length > 0;
    
    if (hasFiles) {
      const formData = createFormData(request as any);
      const response = await axiosInstance.post<ApiSuccessResponse<Comment>>(
        '/comments',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    }

    const response = await axiosInstance.post<ApiSuccessResponse<Comment>>('/comments', {
      itemId: request.itemId,
      content: request.content,
      parentId: request.parentId,
      isAnonymous: request.isAnonymous,
    });
    return response.data;
  },

  async updateComment(
    commentId: string,
    request: CommentUpdateRequest
  ): Promise<ApiSuccessResponse<Comment>> {
    const response = await axiosInstance.patch<ApiSuccessResponse<Comment>>(
      `/comments/${commentId}`,
      request
    );
    return response.data;
  },

  async deleteComment(commentId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>(
      `/comments/${commentId}`
    );
    return response.data;
  },

  async likeComment(commentId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      `/comments/${commentId}/like`
    );
    return response.data;
  },

  async unlikeComment(commentId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>(
      `/comments/${commentId}/like`
    );
    return response.data;
  },

  async pinComment(commentId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      `/comments/${commentId}/pin`
    );
    return response.data;
  },

  async unpinComment(commentId: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>(
      `/comments/${commentId}/pin`
    );
    return response.data;
  },

  async reportComment(
    commentId: string,
    request: CommentReportRequest
  ): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      `/comments/${commentId}/report`,
      request
    );
    return response.data;
  },
};
