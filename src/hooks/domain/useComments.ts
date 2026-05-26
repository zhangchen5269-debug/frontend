
import { useMutation, useQuery } from '@tanstack/react-query';
import { commentsService } from '@/api';
import { useToastStore } from '@/store';
import { commentKeys } from '@/query-keys';
import { useQueryInvalidator, useOptimisticUpdate } from '../infrastructure/useQueryUtils';
import type {
  Comment,
  CommentCreateRequest,
  CommentUpdateRequest,
  CommentReportRequest,
} from '@/types/comment';
import type { PaginationParams, ApiError } from '@/types/api';

export const useComments = (itemId: string, params?: PaginationParams) =&gt; {
  return useQuery({
    queryKey: commentKeys.item(itemId).list(params),
    queryFn: async () =&gt; {
      const response = await commentsService.getComments(itemId, params);
      return response.data;
    },
    enabled: !!itemId,
    staleTime: 2 * 60 * 1000,
  });
};

export const useComment = (commentId: string) =&gt; {
  return useQuery({
    queryKey: commentKeys.detail(commentId),
    queryFn: async () =&gt; {
      const response = await commentsService.getComment(commentId);
      return response.data;
    },
    enabled: !!commentId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateComment = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async (request: CommentCreateRequest) =&gt; {
      const response = await commentsService.createComment(request);
      return response.data;
    },
    onSuccess: (data) =&gt; {
      invalidator.comments.invalidateItemComments(data.itemId);
      addToast({
        type: 'success',
        title: 'Comment added',
        message: 'Your comment has been posted.',
      });
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not post comment',
      });
    },
  });
};

export const useUpdateComment = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async ({
      commentId,
      request,
    }: {
      commentId: string;
      request: CommentUpdateRequest;
    }) =&gt; {
      const response = await commentsService.updateComment(commentId, request);
      return response.data;
    },
    onSuccess: (data) =&gt; {
      invalidator.comments.invalidateItemComments(data.itemId);
      invalidator.comments.invalidateComment(data.id);
      addToast({
        type: 'success',
        title: 'Comment updated',
        message: 'Your comment has been updated.',
      });
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Update failed',
        message: error.message || 'Could not update comment',
      });
    },
  });
};

export const useDeleteComment = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async ({ commentId, itemId }: { commentId: string; itemId: string }) =&gt; {
      await commentsService.deleteComment(commentId);
      return { commentId, itemId };
    },
    onSuccess: (data) =&gt; {
      invalidator.comments.invalidateItemComments(data.itemId);
      addToast({
        type: 'success',
        title: 'Comment deleted',
        message: 'Your comment has been deleted.',
      });
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Delete failed',
        message: error.message || 'Could not delete comment',
      });
    },
  });
};

export const useLikeComment = () =&gt; {
  const invalidator = useQueryInvalidator();
  const optimisticUpdate = useOptimisticUpdate();
  const { createToggleOptimisticUpdate } = optimisticUpdate;
  
  return useMutation({
    mutationFn: async ({ commentId, itemId }: { commentId: string; itemId: string }) =&gt; {
      await commentsService.likeComment(commentId);
      return { commentId, itemId };
    },
    ...createToggleOptimisticUpdate&lt;Comment, { commentId: string; itemId: string }&gt;({
      getQueryKey: (variables) =&gt; commentKeys.detail(variables.commentId),
      updater: (data) =&gt; ({
        ...data,
        hasLiked: true,
        likeCount: data.likeCount + 1,
      }),
      onSettled: (data, error, variables) =&gt; {
        invalidator.comments.invalidateComment(variables.commentId);
        invalidator.comments.invalidateItemComments(variables.itemId);
      },
    }),
  });
};

export const useUnlikeComment = () =&gt; {
  const invalidator = useQueryInvalidator();
  const optimisticUpdate = useOptimisticUpdate();
  const { createToggleOptimisticUpdate } = optimisticUpdate;
  
  return useMutation({
    mutationFn: async ({ commentId, itemId }: { commentId: string; itemId: string }) =&gt; {
      await commentsService.unlikeComment(commentId);
      return { commentId, itemId };
    },
    ...createToggleOptimisticUpdate&lt;Comment, { commentId: string; itemId: string }&gt;({
      getQueryKey: (variables) =&gt; commentKeys.detail(variables.commentId),
      updater: (data) =&gt; ({
        ...data,
        hasLiked: false,
        likeCount: Math.max(0, data.likeCount - 1),
      }),
      onSettled: (data, error, variables) =&gt; {
        invalidator.comments.invalidateComment(variables.commentId);
        invalidator.comments.invalidateItemComments(variables.itemId);
      },
    }),
  });
};

export const usePinComment = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async ({ commentId, itemId }: { commentId: string; itemId: string }) =&gt; {
      await commentsService.pinComment(commentId);
      return { commentId, itemId };
    },
    onSuccess: (data) =&gt; {
      invalidator.comments.invalidateItemComments(data.itemId);
      invalidator.comments.invalidateComment(data.commentId);
      addToast({
        type: 'success',
        title: 'Comment pinned',
        message: 'The comment has been pinned.',
      });
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not pin comment',
      });
    },
  });
};

export const useUnpinComment = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async ({ commentId, itemId }: { commentId: string; itemId: string }) =&gt; {
      await commentsService.unpinComment(commentId);
      return { commentId, itemId };
    },
    onSuccess: (data) =&gt; {
      invalidator.comments.invalidateItemComments(data.itemId);
      invalidator.comments.invalidateComment(data.commentId);
      addToast({
        type: 'info',
        title: 'Comment unpinned',
        message: 'The comment has been unpinned.',
      });
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not unpin comment',
      });
    },
  });
};

export const useReportComment = () =&gt; {
  const { addToast } = useToastStore();
  
  return useMutation({
    mutationFn: async ({
      commentId,
      request,
    }: {
      commentId: string;
      request: CommentReportRequest;
    }) =&gt; {
      await commentsService.reportComment(commentId, request);
    },
    onSuccess: () =&gt; {
      addToast({
        type: 'success',
        title: 'Report submitted',
        message: 'Thank you for your report. We will review it shortly.',
      });
    },
    onError: (error: ApiError) =&gt; {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not submit report',
      });
    },
  });
};

