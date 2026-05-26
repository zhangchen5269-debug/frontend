# 路由系统配置指南

## 目录结构

```
src/routes/
├── index.tsx                    # 主路由配置
├── itemsRoutes.tsx              # Items 模块路由
├── ProtectedRoute.tsx           # 鉴权路由组件
├── GuestRoute.tsx               # 访客路由组件
├── AppLayout.tsx                # 布局组件 (已在 layouts/)
└── ROUTING_GUIDE.md             # 本指南
```

## 路由配置架构

### 1. 分层设计

```
AppRoutes (主入口)
  ├─ coreRoutes (核心路由)
  └─ itemsRoutes (Items 模块路由)
       ├─ /items/lost
       └─ /items/found
```

### 2. 路由配置接口

```typescript
interface RouteConfig {
  path: string
  element: ReactNode
  layout?: 'app' | 'auth' | 'none'
  protected?: boolean
  permission?: string
}
```

## 路由接入指南

### 添加新路由的步骤

#### 1. 创建页面组件

```typescript
// src/pages/(app)/features/YourPage.tsx
export function YourPage() {
  return <PageContainer>{/* Your content */}</PageContainer>
}

export default YourPage // 必须提供 default export
```

#### 2. 创建路由模块（可选）

如果是功能模块，创建独立的路由配置：

```typescript
// src/routes/featureRoutes.tsx
import { lazy } from 'react'

const YourPage = lazy(() => import('@/pages/(app)/features/YourPage'))

export const featureRoutes = [
  {
    path: '/features/your-page',
    element: <YourPage />,
    protected: false, // 是否需要鉴权
    layout: 'app',    // 使用哪个布局
  },
]
```

#### 3. 注册到主路由

在 `routes/index.tsx` 中添加：

```typescript
import { featureRoutes } from './featureRoutes'

const allRoutes: RouteConfig[] = [
  ...coreRoutes,
  ...featureRoutes, // 添加新路由
]
```

## LostItemsPage 路由配置示例

### 完整配置

```typescript
// 1. Lazy Import
const LostItemsPage = lazy(() => import('@/pages/(app)/items/lost/LostItemsPage'))

// 2. Route Config
{
  path: '/items/lost',
  element: <LostItemsPage />,
  layout: 'app',
  protected: false,
}

// 3. Suspense with Fallback
<Suspense fallback={<PageSkeleton />}>
  <AppLayout>
    <LostItemsPage />
  </AppLayout>
</Suspense>
```

## 访问路径

| 路由 | 页面 | 说明 |
|------|------|------|
| `/items/lost` | LostItemsPage | 寻物启事列表 |
| `/items/found` | FoundItemsPage | 失物招领列表 |

## 路由配置特性

### ✅ 懒加载 (Lazy Loading)

所有页面路由都使用 React.lazy() 实现懒加载：

```typescript
const Component = lazy(() => import('@/pages/...'))
```

### ✅ Suspense Fallback

使用 PageSkeleton 作为加载 fallback：

```typescript
<Suspense fallback={<PageSkeleton />}>{children}</Suspense>
```

### ✅ AppLayout 集成

所有 app 布局路由自动使用 AppLayout：

```typescript
{
  layout: 'app',
  element: <AppLayout>{element}</AppLayout>
}
```

### ✅ 鉴权保护

支持 ProtectedRoute 和 GuestRoute：

```typescript
{
  protected: true, // 使用 ProtectedRoute
}
```

## 完整路由树

```typescript
/
├─ /items/lost (LostItemsPage, AppLayout)
├─ /items/found (FoundItemsPage, AppLayout)
├─ /dashboard (Dashboard, AppLayout, Protected)
├─ /login (Login, AuthLayout, Guest)
└─ /404 (NotFound)
```

## 开发流程

### 访问 LostItemsPage

1. 启动开发服务器：
   ```bash
   npm run dev
   ```

2. 在浏览器中访问：
   ```
   http://localhost:5173/items/lost
   ```

## 最佳实践

### ✅ DO

```typescript
// 使用 default export
export default YourPage

// 使用 Lazy import
const YourPage = lazy(() => import('@/pages/...'))

// 使用 PageSkeleton 作为 fallback
<Suspense fallback={<PageSkeleton />}>{children}</Suspense>
```

### ❌ DON'T

```typescript
// 不要直接在路由中写组件
{ path: '/', element: <div>Home</div> } // ❌

// 不要忘记 default export
export function YourPage() { ... } // 没有 default export ❌
```
