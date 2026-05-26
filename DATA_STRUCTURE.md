# 数据结构设计文档

## 📁 目录结构

```
src/types/
├── index.ts           → 导出文件
├── user.ts            → 用户相关类型
├── item.ts            → 物品相关类型
├── comment.ts         → 评论相关类型
├── notification.ts    → 通知相关类型
├── api.ts             → API 响应结构
└── state.ts           → 前端状态结构

src/api/
├── services.ts        → API 服务接口
└── http.ts            → HTTP 客户端配置
```

---

## 1. 用户类型 ([user.ts](file:///c:\Users\jia\Desktop\frontend\src\types\user.ts))

### 核心用户接口

```typescript
interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  phone?: string;
  bio?: string;
  role: 'guest' | 'user' | 'admin';
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UserProfile extends User {
  stats: {
    lostItemsPosted: number;
    foundItemsPosted: number;
    itemsReunited: number;
    helpfulVotes: number;
  };
  preferences: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    smsNotifications: boolean;
    showEmail: boolean;
    showPhone: boolean;
  };
}

interface UserPublic {
  id: string;
  username: string;
  avatar?: string;
  role: UserRole;
  joinedAt: string;
  stats: {
    lostItemsPosted: number;
    foundItemsPosted: number;
    itemsReunited: number;
  };
}
```

### 认证请求/响应

```typescript
// 登录
interface LoginRequest { email: string; password: string; }
interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// 注册
interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

// 修改密码
interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
```

---

## 2. 物品类型 ([item.ts](file:///c:\Users\jia\Desktop\frontend\src\types\item.ts))

### 核心物品接口

```typescript
type ItemType = 'lost' | 'found';
type ItemStatus = 'active' | 'in_progress' | 'resolved' | 'expired' | 'closed' | 'deleted';
type ItemCategory = 
  | 'electronics' | 'documents' | 'clothing' | 'accessories'
  | 'bags' | 'keys' | 'wallets' | 'jewelry' | 'books' | 'sports'
  | 'toys' | 'pets' | 'other';
type ItemPriority = 'low' | 'medium' | 'high' | 'urgent';

interface Item {
  id: string;
  title: string;
  description: string;
  type: ItemType;
  category: ItemCategory;
  status: ItemStatus;
  priority: ItemPriority;
  
  location: Location;
  locationDetails?: string;
  
  date: string;
  time?: string;
  
  images: ItemImage[];
  primaryImageId?: string;
  
  tags: string[];
  color?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  uniqueFeatures?: string;
  estimatedValue?: number;
  
  reward?: number;
  rewardCurrency?: string;
  rewardDescription?: string;
  
  postedById: string;
  postedBy: UserPublic;
  
  viewCount: number;
  commentCount: number;
  shareCount: number;
  bookmarkCount: number;
  
  isVerified: boolean;
  isFeatured: boolean;
  isAnonymous: boolean;
  
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}
```

### 位置接口

```typescript
interface Location {
  id: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
}
```

### 图片接口

```typescript
interface ItemImage {
  id: string;
  url: string;
  thumbnailUrl: string;
  order: number;
  width: number;
  height: number;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}
```

### 搜索参数

```typescript
interface ItemSearchParams {
  q?: string;
  type?: ItemType;
  category?: ItemCategory;
  status?: ItemStatus;
  priority?: ItemPriority;
  city?: string;
  state?: string;
  country?: string;
  tags?: string[];
  hasReward?: boolean;
  hasImages?: boolean;
  isVerified?: boolean;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'createdAt' | 'date' | 'viewCount' | 'priority';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
```

---

## 3. 评论类型 ([comment.ts](file:///c:\Users\jia\Desktop\frontend\src\types\comment.ts))

```typescript
type CommentStatus = 'active' | 'hidden' | 'deleted' | 'reported';

interface Comment {
  id: string;
  itemId: string;
  item?: Item;
  
  content: string;
  images?: string[];
  
  authorId: string;
  author: UserPublic;
  isAnonymous: boolean;
  
  parentId?: string;
  parent?: Comment;
  replies?: Comment[];
  
  status: CommentStatus;
  isPinned: boolean;
  isVerified: boolean;
  
  likeCount: number;
  replyCount: number;
  hasLiked: boolean;
  
  createdAt: string;
  updatedAt: string;
}
```

---

## 4. 通知类型 ([notification.ts](file:///c:\Users\jia\Desktop\frontend\src\types\notification.ts))

```typescript
type NotificationType = 
  | 'item_claimed' | 'item_matched' | 'item_resolved'
  | 'comment_added' | 'comment_liked' | 'comment_replied'
  | 'message_received' | 'system' | 'verification' | 'promotional';

type NotificationStatus = 'unread' | 'read' | 'archived';

interface Notification {
  id: string;
  userId: string;
  user?: UserPublic;
  
  type: NotificationType;
  status: NotificationStatus;
  
  title: string;
  body: string;
  data?: Record<string, unknown>;
  
  relatedItemId?: string;
  relatedItem?: Item;
  relatedUserId?: string;
  relatedUser?: UserPublic;
  
  actionUrl?: string;
  actionText?: string;
  isActionRequired?: boolean;
  
  readAt?: string;
  archivedAt?: string;
  
  createdAt: string;
  expiresAt?: string;
}
```

---

## 5. API 响应结构 ([api.ts](file:///c:\Users\jia\Desktop\frontend\src\types\api.ts))

### 通用响应

```typescript
interface ApiSuccessResponse<T = void> {
  status: 'success';
  data: T;
  meta: {
    timestamp: string;
    requestId: string;
    duration?: number;
    version: string;
  };
  message?: string;
}

interface ApiErrorResponse {
  status: 'error';
  error: {
    code: string;
    message: string;
    details?: ErrorDetail[];
    field?: string;
    stack?: string;
  };
  meta: {
    timestamp: string;
    requestId: string;
    version: string;
  };
}
```

### 分页结构

```typescript
interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
  cursor?: string;
}

interface PaginationInfo {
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

interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationInfo;
}

type ApiPaginatedResponse<T> = ApiSuccessResponse<PaginatedResponse<T>>;
```

### 错误码常量

```typescript
const ErrorCodes = {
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
```

---

## 6. 前端状态结构 ([state.ts](file:///c:\Users\jia\Desktop\frontend\src\types\state.ts))

### 认证状态

```typescript
interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
```

### 物品列表状态

```typescript
interface ItemsState {
  items: Map<string, Item>;           // 按 ID 索引的物品缓存
  myItems: string[];                  // 我的物品 ID 列表
  bookmarks: string[];                // 收藏物品 ID 列表
  searchResults: string[];            // 搜索结果 ID 列表
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  searchQuery: Record<string, unknown>;
  searchMeta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
  } | null;
}
```

### 物品详情状态

```typescript
interface ItemDetailState {
  item: Item | null;
  comments: Comment[];
  isLoading: boolean;
  isLoadingComments: boolean;
  error: string | null;
}
```

### 评论状态

```typescript
interface CommentsState {
  comments: Map<string, Comment>;
  itemComments: Map<string, string[]>;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}
```

### 通知状态

```typescript
interface NotificationsState {
  notifications: Map<string, Notification>;
  unreadIds: string[];
  allIds: string[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  unreadCount: number;
}
```

---

## 7. API 服务接口 ([services.ts](file:///c:\Users\jia\Desktop\frontend\src\api\services.ts))

### 认证服务

```typescript
interface AuthService {
  login(request: LoginRequest): Promise<ApiSuccessResponse<LoginResponse>>;
  register(request: RegisterRequest): Promise<ApiSuccessResponse<LoginResponse>>;
  logout(): Promise<ApiSuccessResponse<void>>;
  refreshToken(): Promise<ApiSuccessResponse<{ accessToken: string }>>;
  verifyEmail(code: string): Promise<ApiSuccessResponse<void>>;
  forgotPassword(request: ForgotPasswordRequest): Promise<ApiSuccessResponse<void>>;
  resetPassword(request: ResetPasswordRequest): Promise<ApiSuccessResponse<void>>;
  changePassword(request: ChangePasswordRequest): Promise<ApiSuccessResponse<void>>;
}
```

### 物品服务

```typescript
interface ItemsService {
  getItems(params?: ItemSearchParams & PaginationParams): Promise<ApiPaginatedResponse<Item>>;
  getItem(itemId: string): Promise<ApiSuccessResponse<Item>>;
  createItem(request: ItemCreateRequest): Promise<ApiSuccessResponse<Item>>;
  updateItem(itemId: string, request: ItemUpdateRequest): Promise<ApiSuccessResponse<Item>>;
  deleteItem(itemId: string): Promise<ApiSuccessResponse<void>>;
  
  getMyItems(params?: PaginationParams): Promise<ApiPaginatedResponse<Item>>;
  
  claimItem(itemId: string): Promise<ApiSuccessResponse<Item>>;
  resolveItem(itemId: string, request: { resolutionType: 'returned' | 'claimed' | 'other'; notes?: string }): Promise<ApiSuccessResponse<Item>>;
  
  bookmarkItem(itemId: string): Promise<ApiSuccessResponse<void>>;
  unbookmarkItem(itemId: string): Promise<ApiSuccessResponse<void>>;
  
  getSimilarItems(itemId: string): Promise<ApiSuccessResponse<SimilarItem[]>>;
  getMatchingItems(): Promise<ApiSuccessResponse<MatchItem[]>>;
}
```

### 评论服务

```typescript
interface CommentsService {
  getComments(itemId: string, params?: PaginationParams): Promise<ApiPaginatedResponse<Comment>>;
  createComment(request: CommentCreateRequest): Promise<ApiSuccessResponse<Comment>>;
  updateComment(commentId: string, request: CommentUpdateRequest): Promise<ApiSuccessResponse<Comment>>;
  deleteComment(commentId: string): Promise<ApiSuccessResponse<void>>;
  likeComment(commentId: string): Promise<ApiSuccessResponse<void>>;
  unlikeComment(commentId: string): Promise<ApiSuccessResponse<void>>;
  reportComment(commentId: string, request: CommentReportRequest): Promise<ApiSuccessResponse<void>>;
}
```

### 通知服务

```typescript
interface NotificationsService {
  getNotifications(params?: PaginationParams): Promise<ApiPaginatedResponse<Notification>>;
  getUnreadCount(): Promise<ApiSuccessResponse<{ count: number }>>;
  markAsRead(request?: NotificationMarkReadRequest): Promise<ApiSuccessResponse<void>>;
  markAsArchived(request?: NotificationMarkArchivedRequest): Promise<ApiSuccessResponse<void>>;
  deleteNotification(notificationId: string): Promise<ApiSuccessResponse<void>>;
}
```

---

## 8. 使用示例

### 物品搜索

```typescript
import type { ItemSearchParams, Item } from '@/types';

const searchParams: ItemSearchParams = {
  q: 'iPhone',
  type: 'lost',
  category: 'electronics',
  city: '北京',
  hasReward: true,
  sortBy: 'date',
  sortOrder: 'desc',
  page: 1,
  limit: 20,
};

const response = await api.items.getItems(searchParams);
const { items, pagination } = response.data;
```

### 处理 API 错误

```typescript
import type { ApiErrorResponse, ErrorCodes } from '@/types';

try {
  await api.auth.login({ email, password });
} catch (error) {
  const err = error as ApiErrorResponse;
  
  switch (err.error.code) {
    case ErrorCodes.INVALID_CREDENTIALS:
      // 显示"用户名或密码错误"
      break;
    case ErrorCodes.VALIDATION_ERROR:
      // 处理字段校验错误
      err.error.details?.forEach(detail => {
        console.log(`${detail.field}: ${detail.message}`);
      });
      break;
  }
}
```

---

## 9. 设计特点

✅ **生产级**: 完整的错误处理、状态管理、缓存策略  
✅ **可扩展**: 枚举类型、可配置的字段、灵活的分页  
✅ **类型安全**: 完整的 TypeScript 类型定义  
✅ **性能优化**: Map 缓存、ID 列表引用、增量加载  
✅ **用户体验**: 完整的通知系统、收藏、搜索功能  
✅ **权限控制**: 区分公开信息和私有信息  
✅ **数据安全**: 敏感字段分离、用户公共信息和完整信息分离
