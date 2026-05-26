import type { User, UserProfile } from './user';
import type { Item } from './item';
import type { Comment } from './comment';
import type { Notification } from './notification';

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface UserState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
}

export interface ItemsState {
  items: Map<string, Item>;
  myItems: string[];
  bookmarks: string[];
  searchResults: string[];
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

export interface ItemDetailState {
  item: Item | null;
  comments: Comment[];
  isLoading: boolean;
  isLoadingComments: boolean;
  error: string | null;
}

export interface CommentsState {
  comments: Map<string, Comment>;
  itemComments: Map<string, string[]>;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

export interface NotificationsState {
  notifications: Map<string, Notification>;
  unreadIds: string[];
  allIds: string[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  unreadCount: number;
}

export interface UiState {
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  notifications: {
    toast: {
      isOpen: boolean;
      message: string;
      type: 'success' | 'error' | 'warning' | 'info';
    } | null;
    modal: {
      isOpen: boolean;
      type: string;
      data: Record<string, unknown> | null;
    } | null;
  };
  modals: Map<string, unknown>;
  dialogs: Map<string, unknown>;
}

export interface RootState {
  auth: AuthState;
  user: UserState;
  items: ItemsState;
  itemDetail: ItemDetailState;
  comments: CommentsState;
  notifications: NotificationsState;
  ui: UiState;
}
