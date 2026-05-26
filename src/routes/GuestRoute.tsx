import { type ReactNode, useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/auth/store/authStore';
import { PageLoading } from '@/components/ui/Loading';
import {
  checkGuestRoute,
  type GuestRouteConfig,
  GuardState,
} from './types';

export interface GuestRouteProps extends GuestRouteConfig {
  children: ReactNode;
}

export function GuestRoute({
  children,
  redirectTo,
  fallback,
  allowAuthenticated,
}: GuestRouteProps) {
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
      checkGuestRoute(guardContext, {
        redirectTo,
        allowAuthenticated,
      }),
    [guardContext, redirectTo, allowAuthenticated]
  );

  // 获取原始跳转来源
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname;

  // 处理不同的状态
  switch (result.state) {
    case GuardState.LOADING:
      return fallback ?? <PageLoading text="加载中..." />;

    case GuardState.UNAUTHORIZED:
      return (
        <Navigate
          to={from ?? result.redirectTo ?? redirectTo ?? '/dashboard'}
          replace
        />
      );

    case GuardState.AUTHENTICATED:
    case GuardState.UNAUTHENTICATED:
    case GuardState.TOKEN_EXPIRED:
    default:
      return <>{children}</>;
  }
}

// 仅访客路由（认证用户也可以访问）
export function PublicRoute({
  children,
  ...props
}: Omit<GuestRouteProps, 'allowAuthenticated'>) {
  return (
    <GuestRoute {...props} allowAuthenticated={true}>
      {children}
    </GuestRoute>
  );
}
