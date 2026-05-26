// 修正导入路径：从 index.tsx 导出 AppRoutes（而不是不存在的 AppRoutes.ts）
export { AppRoutes, createAppRouter } from './index.tsx';
export { ProtectedRoute, RoleRoute, PermissionRoute, AdminRoute } from './ProtectedRoute';
export { GuestRoute, PublicRoute } from './GuestRoute';
export { AuthRoute } from './AuthRoute';
export * from './types';
