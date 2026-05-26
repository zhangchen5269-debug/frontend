import { useMemo, useCallback } from 'react';
import { useAuthStore } from '@/auth/store/authStore';
import type { UserRole, Permission } from '@/types';

export function useRouteGuard() {
  // 从 store 中获取状态和方法
  const authState = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    isTokenExpired: state.isTokenExpired(),
    userRole: state.user?.role,
    user: state.user,
  }));

  const authActions = useAuthStore((state) => ({
    hasRole: state.hasRole,
    hasPermission: state.hasPermission,
    hasAnyPermission: state.hasAnyPermission,
    hasAllPermissions: state.hasAllPermissions,
  }));

  // 检查是否已认证
  const isAuthenticated = useMemo(() => authState.isAuthenticated, [authState.isAuthenticated]);

  // 检查是否正在加载
  const isLoading = useMemo(() => authState.isLoading, [authState.isLoading]);

  // 检查 Token 是否过期
  const isTokenExpired = useMemo(() => authState.isTokenExpired, [authState.isTokenExpired]);

  // 获取用户角色
  const userRole = useMemo(() => authState.userRole, [authState.userRole]);

  // 获取用户信息
  const user = useMemo(() => authState.user, [authState.user]);

  // 检查角色
  const hasRole = useCallback(
    (role: UserRole | UserRole[]) => authActions.hasRole(role),
    [authActions.hasRole]
  );

  // 检查权限
  const hasPermission = useCallback(
    (permission: Permission | Permission[]) => authActions.hasPermission(permission),
    [authActions.hasPermission]
  );

  // 检查任意权限
  const hasAnyPermission = useCallback(
    (permissions: Permission[]) => authActions.hasAnyPermission(permissions),
    [authActions.hasAnyPermission]
  );

  // 检查所有权限
  const hasAllPermissions = useCallback(
    (permissions: Permission[]) => authActions.hasAllPermissions(permissions),
    [authActions.hasAllPermissions]
  );

  // 权限检查组合
  const canAccess = useCallback(
    ({
      roles,
      permissions,
      requireAllPermissions = false,
    }: {
      roles?: UserRole | UserRole[];
      permissions?: Permission | Permission[];
      requireAllPermissions?: boolean;
    }) => {
      // 如果没有认证，返回 false
      if (!isAuthenticated) return false;
      
      // 如果 Token 过期，返回 false
      if (isTokenExpired) return false;
      
      // 检查角色
      const normalizedRoles = Array.isArray(roles) ? roles : roles ? [roles] : [];
      if (normalizedRoles.length > 0 && !hasRole(normalizedRoles)) {
        return false;
      }
      
      // 检查权限
      const normalizedPermissions = Array.isArray(permissions) 
        ? permissions 
        : permissions ? [permissions] : [];
      
      if (normalizedPermissions.length > 0) {
        if (requireAllPermissions) {
          if (!hasAllPermissions(normalizedPermissions)) return false;
        } else {
          if (!hasAnyPermission(normalizedPermissions)) return false;
        }
      }
      
      return true;
    },
    [isAuthenticated, isTokenExpired, hasRole, hasAnyPermission, hasAllPermissions]
  );

  return {
    isAuthenticated,
    isLoading,
    isTokenExpired,
    userRole,
    user,
    hasRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccess,
  };
}

// 权限检查 Hook - 用于组件内部
export function usePermission(permission: Permission | Permission[]) {
  const { hasPermission } = useRouteGuard();
  return useMemo(() => hasPermission(permission), [hasPermission, permission]);
}

// 角色检查 Hook
export function useRole(role: UserRole | UserRole[]) {
  const { hasRole } = useRouteGuard();
  return useMemo(() => hasRole(role), [hasRole, role]);
}

// 管理员检查 Hook
export function useIsAdmin() {
  return useRole('admin');
}
