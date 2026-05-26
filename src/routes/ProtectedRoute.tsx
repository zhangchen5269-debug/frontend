import { type ReactNode, useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/auth/store/authStore';
import { PageLoading } from '@/components/ui/Loading';
import {
  checkProtectedRoute,
  type ProtectedRouteConfig,
  GuardState,
} from './types';

export interface ProtectedRouteProps extends ProtectedRouteConfig {
  children: ReactNode;
}

export function ProtectedRoute({
  children,
  redirectTo,
  fallback,
  roles,
  permissions,
  requireAllPermissions,
  checkTokenExpiry,
}: ProtectedRouteProps) {
  const location = useLocation();
  
  // 从 store 中获取需要的值，避免不必要的重渲染
  const authState = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    isTokenExpired: state.isTokenExpired(),
    hasRole: state.hasRole,
    hasPermission: state.hasPermission,
    hasAnyPermission: state.hasAnyPermission,
    hasAllPermissions: state.hasAllPermissions,
  }));

  // 创建守卫上下文
  const guardContext = useMemo(
    () => ({
      isAuthenticated: authState.isAuthenticated,
      isLoading: authState.isLoading,
      isTokenExpired: authState.isTokenExpired,
      hasRole: authState.hasRole,
      hasPermission: authState.hasPermission,
      hasAnyPermission: authState.hasAnyPermission,
      hasAllPermissions: authState.hasAllPermissions,
    }),
    [authState]
  );

  // 执行检查
  const result = useMemo(
    () =>
      checkProtectedRoute(guardContext, {
        redirectTo,
        roles,
        permissions,
        requireAllPermissions,
        checkTokenExpiry,
      }),
    [guardContext, redirectTo, roles, permissions, requireAllPermissions, checkTokenExpiry]
  );

  // 处理不同的状态
  switch (result.state) {
    case GuardState.LOADING:
      return fallback ?? <PageLoading text="认证中..." />;

    case GuardState.UNAUTHENTICATED:
    case GuardState.TOKEN_EXPIRED:
      return (
        <Navigate
          to={result.redirectTo ?? redirectTo ?? '/login'}
          state={{ from: location }}
          replace
        />
      );

    case GuardState.UNAUTHORIZED:
      return (
        <Navigate
          to={result.redirectTo ?? '/404'}
          state={{ from: location }}
          replace
        />
      );

    case GuardState.AUTHENTICATED:
    default:
      return <>{children}</>;
  }
}

// 角色路由守卫
export function RoleRoute({
  children,
  roles,
  ...props
}: Omit<ProtectedRouteProps, 'roles' | 'permissions'> & {
  roles: Required<ProtectedRouteProps>['roles'];
}) {
  return (
    <ProtectedRoute {...props} roles={roles}>
      {children}
    </ProtectedRoute>
  );
}

// 权限路由守卫
export function PermissionRoute({
  children,
  permissions,
  requireAllPermissions = false,
  ...props
}: Omit<ProtectedRouteProps, 'roles'> & {
  permissions: Required<ProtectedRouteProps>['permissions'];
}) {
  return (
    <ProtectedRoute
      {...props}
      permissions={permissions}
      requireAllPermissions={requireAllPermissions}
    >
      {children}
    </ProtectedRoute>
  );
}

// 管理员路由守卫
export function AdminRoute({
  children,
  ...props
}: Omit<ProtectedRouteProps, 'roles'>) {
  return (
    <ProtectedRoute {...props} roles="admin">
      {children}
    </ProtectedRoute>
  );
}
