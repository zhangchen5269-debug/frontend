# 路由守卫系统使用指南

## 概述

本项目实现了一个完整的生产级路由守卫系统，包括认证检查、权限控制、角色管理和 Token 过期处理。

## 核心组件

### 1. 路由守卫组件

#### ProtectedRoute - 受保护的路由
用于需要认证才能访问的路由。

```tsx
import { ProtectedRoute } from '@/routes';

// 基本用法
<ProtectedRoute>
  <DashboardPage />
</ProtectedRoute>

// 带角色检查
<ProtectedRoute roles={['admin', 'moderator']}>
  <AdminDashboard />
</ProtectedRoute>

// 带权限检查
<ProtectedRoute permissions={['write:items', 'delete:items']}>
  <ItemEditor />
</ProtectedRoute>

// 带自定义重定向
<ProtectedRoute redirectTo="/custom-login">
  <ProtectedPage />
</ProtectedRoute>

// 自定义加载状态
<ProtectedRoute fallback={<CustomLoader />}>
  <ProtectedPage />
</ProtectedRoute>
```

#### RoleRoute - 角色专属路由
简化版的 ProtectedRoute，专门用于角色检查。

```tsx
import { RoleRoute } from '@/routes';

<RoleRoute roles={['admin']}>
  <AdminPanel />
</RoleRoute>
```

#### PermissionRoute - 权限专属路由
简化版的 ProtectedRoute，专门用于权限检查。

```tsx
import { PermissionRoute } from '@/routes';

<PermissionRoute permissions={['manage:users']} requireAllPermissions={true}>
  <UserManager />
</PermissionRoute>
```

#### AdminRoute - 管理员专属路由
只允许管理员访问的路由。

```tsx
import { AdminRoute } from '@/routes';

<AdminRoute>
  <AdminSettings />
</AdminRoute>
```

#### GuestRoute - 访客路由
用于只允许未登录用户访问的路由（如登录、注册页）。

```tsx
import { GuestRoute } from '@/routes';

<GuestRoute redirectTo="/dashboard">
  <LoginPage />
</GuestRoute>
```

#### PublicRoute - 公开路由
所有用户都可以访问的路由，包括已登录用户。

```tsx
import { PublicRoute } from '@/routes';

<PublicRoute>
  <AboutPage />
</PublicRoute>
```

#### AuthRoute - 认证路由
用于认证相关页面，已登录用户会被重定向。

```tsx
import { AuthRoute } from '@/routes';

<AuthRoute redirectTo="/">
  <LoginPage />
</AuthRoute>
```

### 2. Hooks

#### useRouteGuard - 主路由守卫 Hook
在组件内部使用的完整权限检查。

```tsx
import { useRouteGuard } from '@/hooks/infrastructure/useRouteGuard';

function MyComponent() {
  const {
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
  } = useRouteGuard();

  // 检查角色
  if (hasRole('admin')) {
    // 显示管理员内容
  }

  // 检查权限
  if (hasPermission('write:items')) {
    // 显示编辑按钮
  }

  // 组合检查
  if (canAccess({ roles: ['moderator'], permissions: ['moderate:content'] })) {
    // 显示审核内容
  }

  return <div>...</div>;
}
```

#### usePermission - 权限检查 Hook
简化的权限检查 Hook。

```tsx
import { usePermission } from '@/hooks/infrastructure/useRouteGuard';

function EditButton() {
  const canEdit = usePermission('write:items');
  
  if (!canEdit) return null;
  
  return <button>编辑</button>;
}
```

#### useRole - 角色检查 Hook
简化的角色检查 Hook。

```tsx
import { useRole } from '@/hooks/infrastructure/useRouteGuard';

function AdminBadge() {
  const isAdmin = useRole('admin');
  
  if (!isAdmin) return null;
  
  return <span>管理员</span>;
}
```

#### useIsAdmin - 管理员检查 Hook
专门用于检查是否为管理员。

```tsx
import { useIsAdmin } from '@/hooks/infrastructure/useRouteGuard';

function AdminPanel() {
  const isAdmin = useIsAdmin();
  
  if (!isAdmin) return null;
  
  return <div>管理员面板</div>;
}
```

### 3. Loading 组件

#### Loading - 通用加载组件
```tsx
import { Loading } from '@/components/ui/Loading';

// 默认样式
<Loading />

// 自定义大小
<Loading size="lg" />

// 自定义样式
<Loading variant="dots" color="white" />

// 带文本
<Loading text="加载中..." />
```

#### PageLoading - 页面加载组件
```tsx
import { PageLoading } from '@/components/ui/Loading';

<PageLoading text="正在加载页面..." />
```

#### ButtonLoading - 按钮加载组件
```tsx
import { ButtonLoading } from '@/components/ui/Loading';

<button disabled={isLoading}>
  {isLoading ? <ButtonLoading /> : '提交'}
</button>
```

## 权限系统

### 角色定义
```typescript
type UserRole = 'guest' | 'user' | 'moderator' | 'admin';
```

### 权限定义
```typescript
type Permission = 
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
```

### 角色-权限映射
| 角色 | 权限 |
|------|------|
| guest | read:items, read:comments |
| user | guest 的所有 + write:items, delete:items, write:comments, delete:comments, read:notifications, write:notifications |
| moderator | user 的所有 + moderate:content |
| admin | moderator 的所有 + manage:users, admin:system |

## Token 过期处理

系统会自动处理 Token 过期：

1. **定期检查**：每 30 秒检查一次 Token 是否过期
2. **页面可见性检查**：当页面重新可见时检查 Token
3. **自动处理**：过期后自动清除状态并跳转登录页
4. **用户提示**：显示会话过期的提示信息

```tsx
import { useAuthToken } from '@/providers/AuthTokenProvider';

function MyComponent() {
  const { checkTokenExpiry, handleTokenExpiry, refreshTokenIfNeeded } = useAuthToken();
  
  // 手动检查
  if (checkTokenExpiry()) {
    // Token 已过期
  }
  
  // 手动刷新
  const refresh = async () => {
    await refreshTokenIfNeeded();
  };
}
```

## 在路由配置中使用

```tsx
import { 
  ProtectedRoute, 
  GuestRoute, 
  AdminRoute,
  PublicRoute 
} from '@/routes';

function AppRoutes() {
  return (
    <Routes>
      {/* 公开路由 */}
      <Route path="/" element={
        <PublicRoute>
          <HomePage />
        </PublicRoute>
      } />
      
      {/* 认证相关路由 */}
      <Route path="/login" element={
        <GuestRoute>
          <LoginPage />
        </GuestRoute>
      } />
      
      {/* 受保护的路由 */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardPage />
        </ProtectedRoute>
      } />
      
      {/* 角色受限路由 */}
      <Route path="/admin" element={
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      } />
      
      {/* 权限受限路由 */}
      <Route path="/items/new" element={
        <ProtectedRoute permissions={['write:items']}>
          <NewItemPage />
        </ProtectedRoute>
      } />
      
      {/* 404 路由 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
```

## 与 React Query 集成

在认证相关的 mutations 中更新 Auth Store：

```tsx
import { useAuthStore } from '@/auth/store/authStore';

function useLogin() {
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);
  
  return useMutation({
    mutationFn: authService.login,
    onSuccess: (response) => {
      // 计算 Token 过期时间（例如：24小时后）
      const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
      
      // 更新认证状态
      setAuthenticated(response.user, expiresAt);
    },
  });
}

function useLogout() {
  const reset = useAuthStore(state => state.reset);
  
  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      reset();
    },
  });
}
```

## 最佳实践

### 1. 路由守卫的使用
- 使用最具体的守卫组件（AdminRoute > RoleRoute > ProtectedRoute）
- 尽量在路由配置层处理鉴权，而不是组件内部
- 提供友好的重定向和加载状态

### 2. 权限检查
- 在组件中使用 usePermission/useRole 进行 UI 元素的条件渲染
- 在 API 层也要进行权限验证（前端验证只是辅助）
- 使用最小权限原则

### 3. Token 管理
- 合理设置 Token 过期时间
- 在登录时正确设置 expiresAt
- 利用自动过期检查，避免重复代码

### 4. 性能优化
- 使用 selector 从 Store 中只获取需要的状态
- 避免在渲染循环中进行权限检查
- 使用 useMemo 缓存权限检查结果

## 目录结构

```
src/
├── auth/
│   └── store/
│       └── authStore.ts      # 认证状态管理
├── routes/
│   ├── types.ts              # 路由守卫类型定义
│   ├── ProtectedRoute.tsx    # 受保护路由组件
│   ├── GuestRoute.tsx        # 访客路由组件
│   ├── AuthRoute.tsx         # 认证路由组件
│   ├── ROUTE_GUARD_GUIDE.md  # 本文档
│   └── index.ts
├── hooks/
│   └── infrastructure/
│       └── useRouteGuard.ts  # 路由守卫 Hooks
├── providers/
│   └── AuthTokenProvider.tsx # Token 管理 Provider
└── components/
    └── ui/
        └── Loading/          # 加载组件
```
