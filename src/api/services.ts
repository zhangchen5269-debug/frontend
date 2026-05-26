import type {
  User,
  UserProfile,
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/user';
import type {
  Item,
  ItemCreateRequest,
  ItemUpdateRequest,
  ItemSearchParams,
  SimilarItem,
  MatchItem,
} from '@/types/item';
import type {
  Comment,
  CommentCreateRequest,
  CommentUpdateRequest,
  CommentReportRequest,
} from '@/types/comment';
import type {
  Notification,
  NotificationCreateRequest,
  NotificationMarkReadRequest,
  NotificationMarkArchivedRequest,
} from '@/types/notification';
import type {
  ApiSuccessResponse,
  ApiPaginatedResponse,
  PaginationParams,
} from '@/types/api';

export interface AuthService {
  login(request: LoginRequest): Promise<ApiSuccessResponse<LoginResponse>>;
  register(request: RegisterRequest): Promise<ApiSuccessResponse<LoginResponse>>;
  logout(): Promise<ApiSuccessResponse<void>>;
  refreshToken(): Promise<ApiSuccessResponse<{ accessToken: string }>>;
  verifyEmail(code: string): Promise<ApiSuccessResponse<void>>;
  resendVerificationEmail(): Promise<ApiSuccessResponse<void>>;
  verifyPhone(code: string): Promise<ApiSuccessResponse<void>>;
  resendVerificationCode(): Promise<ApiSuccessResponse<void>>;
  forgotPassword(request: ForgotPasswordRequest): Promise<ApiSuccessResponse<void>>;
  resetPassword(request: ResetPasswordRequest): Promise<ApiSuccessResponse<void>>;
  changePassword(request: ChangePasswordRequest): Promise<ApiSuccessResponse<void>>;
}

export interface UserService {
  getProfile(): Promise<ApiSuccessResponse<UserProfile>>;
  getPublicProfile(userId: string): Promise<ApiSuccessResponse<{ user: UserPublic }>>;
  updateProfile(request: UpdateProfileRequest): Promise<ApiSuccessResponse<User>>;
  updatePreferences(request: UpdatePreferencesRequest): Promise<ApiSuccessResponse<User>>;
  uploadAvatar(file: File): Promise<ApiSuccessResponse<{ url: string }>>;
  deleteAvatar(): Promise<ApiSuccessResponse<void>>;
}

export interface ItemsService {
  getItems(params?: ItemSearchParams & PaginationParams): Promise<ApiPaginatedResponse<Item>>;
  getItem(itemId: string): Promise<ApiSuccessResponse<Item>>;
  createItem(request: ItemCreateRequest): Promise<ApiSuccessResponse<Item>>;
  updateItem(itemId: string, request: ItemUpdateRequest): Promise<ApiSuccessResponse<Item>>;
  deleteItem(itemId: string): Promise<ApiSuccessResponse<void>>;
  
  getMyItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>>;
  getMyLostItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>>;
  getMyFoundItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>>;
  getResolvedItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>>;
  
  claimItem(itemId: string): Promise<ApiSuccessResponse<Item>>;
  unclaimItem(itemId: string): Promise<ApiSuccessResponse<Item>>;
  
  resolveItem(itemId: string, request: { 
    resolutionType: 'returned' | 'claimed' | 'other';
    notes?: string;
  }): Promise<ApiSuccessResponse<Item>>;
  closeItem(itemId: string, request?: { reason?: string }): Promise<ApiSuccessResponse<Item>>;
  reopenItem(itemId: string): Promise<ApiSuccessResponse<Item>>;
  
  bookmarkItem(itemId: string): Promise<ApiSuccessResponse<void>>;
  unbookmarkItem(itemId: string): Promise<ApiSuccessResponse<void>>;
  getBookmarks(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>>;
  
  getSimilarItems(itemId: string): Promise<ApiSuccessResponse<SimilarItem[]>>;
  getMatchingItems(): Promise<ApiSuccessResponse<MatchItem[]>>;
  
  searchItems(request: ItemSearchParams): Promise<ApiPaginatedResponse<Item>>;
  uploadItemImages(itemId: string, files: File[]): Promise<ApiSuccessResponse<{ images: any[] }>>;
  deleteItemImage(itemId: string, imageId: string): Promise<ApiSuccessResponse<void>>;
}

export interface CommentsService {
  getComments(itemId: string, params?: PaginationParams): Promise<ApiPaginatedResponse<Comment>>;
  getComment(commentId: string): Promise<ApiSuccessResponse<Comment>>;
  createComment(request: CommentCreateRequest): Promise<ApiSuccessResponse<Comment>>;
  updateComment(commentId: string, request: CommentUpdateRequest): Promise<ApiSuccessResponse<Comment>>;
  deleteComment(commentId: string): Promise<ApiSuccessResponse<void>>;
  likeComment(commentId: string): Promise<ApiSuccessResponse<void>>;
  unlikeComment(commentId: string): Promise<ApiSuccessResponse<void>>;
  pinComment(commentId: string): Promise<ApiSuccessResponse<void>>;
  unpinComment(commentId: string): Promise<ApiSuccessResponse<void>>;
  reportComment(commentId: string, request: CommentReportRequest): Promise<ApiSuccessResponse<void>>;
}

export interface NotificationsService {
  getNotifications(params?: PaginationParams): Promise<ApiPaginatedResponse<Notification>>;
  getUnreadCount(): Promise<ApiSuccessResponse<{ count: number }>>;
  markAsRead(request?: NotificationMarkReadRequest): Promise<ApiSuccessResponse<void>>;
  markAsArchived(request?: NotificationMarkArchivedRequest): Promise<ApiSuccessResponse<void>>;
  deleteNotification(notificationId: string): Promise<ApiSuccessResponse<void>>;
  deleteAllNotifications(): Promise<ApiSuccessResponse<void>>;
  createNotification(request: NotificationCreateRequest): Promise<ApiSuccessResponse<Notification>>;
}

export interface Services {
  auth: AuthService;
  user: UserService;
  items: ItemsService;
  comments: CommentsService;
  notifications: NotificationsService;
}
