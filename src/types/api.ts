export type ApiResponseStatus = 'success' | 'error';

export interface ApiResponseMeta {
  timestamp: string;
  requestId: string;
  duration?: number;
  version: string;
}

export interface ApiSuccessResponse<T = void> {
  status: ApiResponseStatus;
  data: T;
  meta: ApiResponseMeta;
  message?: string;
}

export interface ApiErrorResponse {
  status: ApiResponseStatus;
  error: ApiError;
  meta: ApiResponseMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: ErrorDetail[];
  field?: string;
  stack?: string;
}

export interface ErrorDetail {
  code: string;
  message: string;
  field: string;
  location?: 'body' | 'query' | 'params' | 'headers';
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
  cursor?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  nextPage?: number;
  prevPage?: number;
  nextCursor?: string;
  prevCursor?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationInfo;
}

export interface ApiPaginatedResponse<T> extends ApiSuccessResponse<PaginatedResponse<T>> {}

export const ErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  USERNAME_ALREADY_EXISTS: 'USERNAME_ALREADY_EXISTS',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  ITEM_NOT_FOUND: 'ITEM_NOT_FOUND',
  COMMENT_NOT_FOUND: 'COMMENT_NOT_FOUND',
  FILE_UPLOAD_FAILED: 'FILE_UPLOAD_FAILED',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  UNSUPPORTED_FILE_TYPE: 'UNSUPPORTED_FILE_TYPE',
  DUPLICATE_SUBMISSION: 'DUPLICATE_SUBMISSION',
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];
