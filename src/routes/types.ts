import type { UserRole, Permission } from '@/types';

// 路由守卫状态
export enum GuardState {
  LOADING = 'loading',
  AUTHENTICATED = 'authenticated',
  UNAUTHENTICATED = 'unauthenticated',
  UNAUTHORIZED = 'unauthorized',
  TOKEN_EXPIRED = 'token_expired',
}

// 路由守卫结果
export interface GuardResult {
  state: GuardState;
  redirectTo?: string;
}

// 基础守卫配置
export interface BaseGuardConfig {
  redirectTo?: string;
  fallback?: React.ReactNode;
}

// 受保护路由配置
export interface ProtectedRouteConfig extends BaseGuardConfig {
  roles?: UserRole | UserRole[];
  permissions?: Permission | Permission[];
  requireAllPermissions?: boolean;
  checkTokenExpiry?: boolean;
}

// 访客路由配置
export interface GuestRouteConfig extends BaseGuardConfig {
  allowAuthenticated?: boolean;
}

// 认证路由配置
export interface AuthRouteConfig extends BaseGuardConfig {
  // 认证路由特定配置
}

// 路由守卫上下文
export interface GuardContext {
  isAuthenticated: boolean;
  isLoading: boolean;
  isTokenExpired: boolean;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
  hasPermission: (permissions: Permission | Permission[]) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
}

// 默认配置
export const DEFAULT_PROTECTED_CONFIG: Required<Omit<ProtectedRouteConfig, 'fallback'>> = {
  redirectTo: '/login',
  roles: [],
  permissions: [],
  requireAllPermissions: false,
  checkTokenExpiry: true,
};

export const DEFAULT_GUEST_CONFIG: Required<Omit<GuestRouteConfig, 'fallback'>> = {
  redirectTo: '/dashboard',
  allowAuthenticated: false,
};

export const DEFAULT_AUTH_CONFIG: Required<Omit<AuthRouteConfig, 'fallback'>> = {
  redirectTo: '/',
};

// 工具函数：规范化数组
export const normalizeArray = <T>(value: T | T[] | undefined): T[] => {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
};

// 工具函数：检查角色
export const checkRoles = (
  context: GuardContext,
  roles?: UserRole | UserRole[]
): boolean => {
  const normalizedRoles = normalizeArray(roles);
  if (normalizedRoles.length === 0) return true;
  return context.hasRole(normalizedRoles);
};

// 工具函数：检查权限
export const checkPermissions = (
  context: GuardContext,
  permissions?: Permission | Permission[],
  requireAll: boolean = false
): boolean => {
  const normalizedPermissions = normalizeArray(permissions);
  if (normalizedPermissions.length === 0) return true;
  
  if (requireAll) {
    return context.hasAllPermissions(normalizedPermissions);
  }
  return context.hasAnyPermission(normalizedPermissions);
};

// 工具函数：执行受保护路由检查
export const checkProtectedRoute = (
  context: GuardContext,
  config: ProtectedRouteConfig = {}
): GuardResult => {
  const mergedConfig = { ...DEFAULT_PROTECTED_CONFIG, ...config };

  // 检查加载状态
  if (context.isLoading) {
    return { state: GuardState.LOADING };
  }

  // 检查 Token 过期
  if (mergedConfig.checkTokenExpiry && context.isTokenExpired && context.isAuthenticated) {
    return {
      state: GuardState.TOKEN_EXPIRED,
      redirectTo: '/login',
    };
  }

  // 检查认证状态
  if (!context.isAuthenticated) {
    return {
      state: GuardState.UNAUTHENTICATED,
      redirectTo: mergedConfig.redirectTo,
    };
  }

  // 检查角色
  if (!checkRoles(context, mergedConfig.roles)) {
    return {
      state: GuardState.UNAUTHORIZED,
      redirectTo: '/404',
    };
  }

  // 检查权限
  if (!checkPermissions(context, mergedConfig.permissions, mergedConfig.requireAllPermissions)) {
    return {
      state: GuardState.UNAUTHORIZED,
      redirectTo: '/404',
    };
  }

  // 所有检查通过
  return { state: GuardState.AUTHENTICATED };
};

// 工具函数：执行访客路由检查
export const checkGuestRoute = (
  context: GuardContext,
  config: GuestRouteConfig = {}
): GuardResult => {
  const mergedConfig = { ...DEFAULT_GUEST_CONFIG, ...config };

  // 检查加载状态
  if (context.isLoading) {
    return { state: GuardState.LOADING };
  }

  // 如果已认证且不允许已认证用户访问
  if (context.isAuthenticated && !mergedConfig.allowAuthenticated) {
    return {
      state: GuardState.UNAUTHORIZED,
      redirectTo: mergedConfig.redirectTo,
    };
  }

  // Token 过期的情况，仍然允许访问
  if (context.isTokenExpired) {
    return { state: GuardState.AUTHENTICATED };
  }

  // 通过检查
  return { state: GuardState.AUTHENTICATED };
};

// 工具函数：执行认证路由检查
export const checkAuthRoute = (
  context: GuardContext,
  config: AuthRouteConfig = {}
): GuardResult => {
  const mergedConfig = { ...DEFAULT_AUTH_CONFIG, ...config };

  // 检查加载状态
  if (context.isLoading) {
    return { state: GuardState.LOADING };
  }

  // 如果已认证，重定向
  if (context.isAuthenticated && !context.isTokenExpired) {
    return {
      state: GuardState.UNAUTHORIZED,
      redirectTo: mergedConfig.redirectTo,
    };
  }

  // 通过检查
  return { state: GuardState.AUTHENTICATED };
};
