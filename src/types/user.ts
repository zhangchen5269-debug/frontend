import { useAuthStore, useAppStore, useToastStore } from '@/store';

// 角色定义
export type UserRole = 'guest' | 'user' | 'admin' | 'moderator';

// 权限定义
export type Permission = 
  | 'read:items'
  | 'write:items'
  | 'delete:items'
  | 'read:comments'
  | 'write:comments'
  | 'delete:comments'
  | 'moderate:content'
  | 'manage:users'
  | 'admin:system'
  | 'read:notifications'
  | 'write:notifications';

// 角色权限映射
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  guest: ['read:items', 'read:comments'],
  user: [
    'read:items',
    'write:items',
    'delete:items',
    'read:comments',
    'write:comments',
    'delete:comments',
    'read:notifications',
    'write:notifications',
  ],
  moderator: [
    'read:items',
    'write:items',
    'delete:items',
    'read:comments',
    'write:comments',
    'delete:comments',
    'moderate:content',
    'read:notifications',
    'write:notifications',
  ],
  admin: [
    'read:items',
    'write:items',
    'delete:items',
    'read:comments',
    'write:comments',
    'delete:comments',
    'moderate:content',
    'manage:users',
    'admin:system',
    'read:notifications',
    'write:notifications',
  ],
};

export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  phone?: string;
  bio?: string;
  role: UserRole;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends User {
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

export interface UserPublic {
  id: string;
  username: string;
  name?: string;
  avatar?: string;
  role: UserRole;
  joinedAt: string;
  stats: {
    lostItemsPosted: number;
    foundItemsPosted: number;
    itemsReunited: number;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export interface UpdateProfileRequest {
  username?: string;
  phone?: string;
  bio?: string;
  avatar?: string;
}

export interface UpdatePreferencesRequest {
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  smsNotifications?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface VerifyEmailRequest {
  code: string;
}

export interface VerifyPhoneRequest {
  code: string;
}
