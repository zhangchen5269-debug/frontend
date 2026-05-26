
# 生产级架构固化方案

&gt; **版本**: 1.0.0  
&gt; **生效日期**: 2026-05-22  
&gt; **状态**: 🔒 已固化 - 除非重大重构否则不得修改

---

## 1. 最终推荐目录结构

```
src/
├── api/                           # API 层（隔离所有网络请求）
│   ├── http.ts                    # HTTP 客户端单例
│   ├── types.ts                   # API 通用类型
│   ├── implementations/           # API 实现层
│   │   ├── auth.service.ts
│   │   ├── items.service.ts
│   │   ├── comments.service.ts
│   │   └── notifications.service.ts
│   └── index.ts                   # 统一导出
│
├── auth/                          # 认证模块（功能模块示例）
│   ├── TokenManager.ts            # 底层工具
│   ├── AuthSyncManager.ts         # 同步管理器
│   ├── services/                  # 业务服务
│   │   └── authActionService.ts
│   ├── store/                     # 状态管理
│   │   └── authStore.ts
│   ├── context/                   # React Context
│   │   └── AuthContext.tsx
│   └── index.ts
│
├── components/                    # 组件层（严格分层）
│   ├── ui/                        # UI 基础组件（纯展示，无业务）
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Card/
│   │   ├── Container/
│   │   └── index.ts
│   ├── feedback/                  # 反馈组件
│   │   ├── Toast/
│   │   ├── Modal/
│   │   └── index.ts
│   ├── layout/                    # 布局组件
│   │   ├── Navbar/
│   │   ├── Sidebar/
│   │   ├── Header/
│   │   └── index.ts
│   ├── features/                  # 业务功能组件（按领域）
│   │   ├── items/
│   │   ├── comments/
│   │   └── index.ts
│   └── composites/                # 复合组件（组合 UI 和 features）
│       └── index.ts
│
├── hooks/                         # Hooks 层（严格分层）
│   ├── primitive/                 # 原始 Hooks（无业务，通用）
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   └── index.ts
│   ├── domain/                    # 领域 Hooks（按模块组织）
│   │   ├── useAuth.ts
│   │   ├── useItems.ts
│   │   ├── useComments.ts
│   │   ├── useNotifications.ts
│   │   └── index.ts
│   ├── infrastructure/            # 基础设施 Hooks
│   │   ├── useQueryUtils.ts
│   │   ├── useToast.ts
│   │   └── index.ts
│   └── index.ts
│
├── layouts/                       # 页面布局（纯布局，无业务）
│   ├── AppLayout.tsx
│   ├── AuthLayout.tsx
│   ├── MainLayout.tsx
│   └── index.ts
│
├── lib/                           # 工具库（纯函数，无副作用）
│   ├── utils.ts
│   ├── design-system.ts
│   └── index.ts
│
├── pages/                         # 页面层（路由终点）
│   ├── (auth)/                    # 认证相关页面组
│   │   ├── Login.tsx
│   │   └── Register.tsx
│   ├── (app)/                     # 主应用页面组
│   │   ├── Home.tsx
│   │   ├── Dashboard.tsx
│   │   └── items/
│   │       ├── ItemList.tsx
│   │       └── ItemDetail.tsx
│   ├── NotFound.tsx
│   └── index.ts
│
├── providers/                     # Providers 层（全局上下文）
│   ├── QueryProvider.tsx
│   ├── ThemeProvider.tsx
│   ├── LayoutProvider.tsx
│   └── index.ts
│
├── query-keys/                    # Query Key 层（统一管理）
│   ├── queryKeyFactory.ts
│   ├── queryInvalidator.ts
│   ├── optimisticUpdates.ts
│   ├── authKeys.ts
│   ├── itemsKeys.ts
│   ├── commentsKeys.ts
│   ├── notificationsKeys.ts
│   ├── README.md
│   └── index.ts
│
├── routes/                        # 路由层（路由配置）
│   ├── index.tsx
│   ├── ProtectedRoute.tsx
│   ├── GuestRoute.tsx
│   ├── AuthRoute.tsx
│   └── index.ts
│
├── store/                         # Store 层（全局状态，严格限制）
│   ├── useAppStore.ts             # 应用级状态
│   ├── useLayoutStore.ts          # 布局状态
│   ├── useToastStore.ts           # Toast 状态
│   └── index.ts
│
├── styles/                        # 样式层
│   └── index.css
│
├── types/                         # 类型层（按领域组织）
│   ├── user.ts
│   ├── item.ts
│   ├── comment.ts
│   ├── notification.ts
│   ├── api.ts
│   ├── state.ts
│   └── index.ts
│
├── App.tsx                        # 应用入口
└── main.tsx                       # React 入口
```

---

## 2. 每层职责

### 2.1 API 层 (`api/`)
**职责**: 所有网络请求的唯一入口点
- HTTP 客户端封装
- API 请求/响应拦截
- 错误处理
- Token 管理
- 请求去重
- 缓存控制

**禁止**: 
- 包含任何业务逻辑
- 直接在组件中调用
- 包含 React hooks

### 2.2 组件层 (`components/`)

#### UI 组件 (`components/ui/`)
**职责**: 纯展示型基础组件
- 无业务逻辑
- 可复用
- 接收 props 控制行为
- 无外部状态依赖

#### 业务功能组件 (`components/features/`)
**职责**: 按领域组织的业务组件
- 可包含领域特定逻辑
- 可使用 domain hooks
- 不可跨领域依赖

#### 复合组件 (`components/composites/`)
**职责**: 组合多个组件的容器
- 协调子组件交互
- 处理组件间数据流
- 不包含核心业务逻辑

### 2.3 Hooks 层 (`hooks/`)

#### 原始 Hooks (`hooks/primitive/`)
**职责**: 通用工具 hooks
- 无业务逻辑
- 可跨项目复用
- 不依赖项目特定代码

#### 领域 Hooks (`hooks/domain/`)
**职责**: 按领域组织的业务 hooks
- 封装领域特定逻辑
- 管理领域数据状态
- 使用对应领域的 query keys

#### 基础设施 Hooks (`hooks/infrastructure/`)
**职责**: 项目基础设施 hooks
- 封装第三方库
- 提供项目级通用功能
- 如 query utils、toast 等

### 2.4 Store 层 (`store/`)
**职责**: 全局 UI 状态管理
- 只放真正需要全局共享的状态
- 优先使用 React Query 管理服务端状态
- 状态保持扁平、简单

### 2.5 Query Keys 层 (`query-keys/`)
**职责**: 统一管理所有 React Query keys
- 所有 query key 必须在此定义
- 禁止在组件/hooks 中手写
- 提供系统化的失效方法

### 2.6 页面层 (`pages/`)
**职责**: 路由终点组件
- 组合业务功能
- 不包含复杂业务逻辑
- 保持轻薄

---

## 3. 禁止事项

### 3.1 绝对禁止

❌ **在组件中直接调用 API**  
必须通过 domain hooks 或 API services

❌ **手写 query key**  
所有 query key 必须来自 `query-keys/` 目录

❌ **巨型组件**  
单个组件文件超过 200 行必须拆分

❌ **巨型 store**  
单个 store 超过 5 个状态必须拆分

❌ **跨层依赖**  
- 组件不能直接依赖 API
- UI 组件不能依赖业务 hooks
- Pages 不能直接调用 API

❌ **循环依赖**  
使用工具检测循环依赖，出现即修复

### 3.2 强烈不推荐

⚠️ **过度使用 Context**  
Context 只放真正需要全局的内容

⚠️ **过度封装**  
不要为了封装而封装，保持简单

⚠️ **过早优化**  
先保证可维护，再考虑性能

⚠️ **自定义 hooks 爆炸**  
每个新 hook 必须有明确的复用价值

---

## 4. Query 分层

### 4.1 Query Key 结构规范

```typescript
// 层级: [domain] → [type] → [identifier] → [params]
itemKeys.list({ page: 1, limit: 20 })           // ['items', 'list', { ... }]
itemKeys.detail('item-123')                      // ['items', 'detail', 'item-123']
itemKeys.infinite({ cursor: 'abc' })             // ['items', 'infinite', { ... }]
itemKeys.search('keyword')                       // ['items', 'search', 'keyword']
```

### 4.2 Query 分层架构

```
┌─────────────────────────────────────────┐
│         Component / Page                │  使用 domain hooks
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      Domain Hooks (useItems.ts)         │  封装业务逻辑，使用 query keys
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│    Query Keys (itemsKeys.ts)            │  统一 key 管理
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│    API Service (items.service.ts)       │  网络请求封装
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      HTTP Client (http.ts)              │  底层 HTTP 处理
└─────────────────────────────────────────┘
```

### 4.3 Query 使用规范

```typescript
// ✅ 正确
import { useItems } from '@/hooks/domain/useItems';

function ItemList() {
  const { data, isLoading } = useItems({ status: 'active' });
  // ...
}

// ❌ 错误
import { useQuery } from '@tanstack/react-query';
import { itemsService } from '@/api';

function ItemList() {
  const { data, isLoading } = useQuery({
    queryKey: ['items', 'list', { status: 'active' }], // 手写 key ❌
    queryFn: () =&gt; itemsService.getItems({ status: 'active' }), // 直接调用 API ❌
  });
  // ...
}
```

---

## 5. Hook 分层

### 5.1 Hook 分类标准

| 类型 | 位置 | 职责 | 示例 |
|------|------|------|------|
| Primitive | `hooks/primitive/` | 通用工具，无业务 | useDebounce, useLocalStorage |
| Infrastructure | `hooks/infrastructure/` | 项目基础设施 | useQueryUtils, useToast |
| Domain | `hooks/domain/` | 领域业务逻辑 | useItems, useAuth, useComments |

### 5.2 Hook 创建规范

#### Primitive Hook 示例

```typescript
// hooks/primitive/useDebounce.ts
import { useState, useEffect } from 'react';

export function useDebounce&lt;T&gt;(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState&lt;T&gt;(value);

  useEffect(() =&gt; {
    const handler = setTimeout(() =&gt; setDebouncedValue(value), delay);
    return () =&gt; clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}
```

#### Domain Hook 示例

```typescript
// hooks/domain/useItems.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { itemsService } from '@/api';
import { itemKeys } from '@/query-keys';
import { useQueryInvalidator, useOptimisticUpdate } from '../infrastructure/useQueryUtils';

export function useItems(params?: ItemFilters) {
  return useQuery({
    queryKey: itemKeys.list(params),
    queryFn: () =&gt; itemsService.getItems(params),
  });
}

export function useCreateItem() {
  const invalidator = useQueryInvalidator();
  
  return useMutation({
    mutationFn: itemsService.createItem,
    onSuccess: () =&gt; {
      invalidator.items.invalidateAllItems();
    },
  });
}
```

### 5.3 Hook 命名规范

- `use{Domain}{Action}` - 领域动作 hook (useItemsCreate)
- `use{Feature}` - 功能 hook (useToast)
- `use{Utility}` - 工具 hook (useDebounce)

---

## 6. Service 分层

### 6.1 Service 架构

```typescript
// api/implementations/items.service.ts
import { http } from '../http';
import type { Item, ItemCreateRequest, ApiResponse } from '@/types';

export class ItemsService {
  async getItems(params?: ItemFilters): Promise&lt;ApiResponse&lt;Item[]&gt;&gt; {
    return http.get&lt;ApiResponse&lt;Item[]&gt;&gt;('/items', { params });
  }

  async createItem(data: ItemCreateRequest): Promise&lt;ApiResponse&lt;Item&gt;&gt; {
    return http.post&lt;ApiResponse&lt;Item&gt;&gt;('/items', data);
  }

  async updateItem(id: string, data: Partial&lt;Item&gt;): Promise&lt;ApiResponse&lt;Item&gt;&gt; {
    return http.patch&lt;ApiResponse&lt;Item&gt;&gt;(`/items/${id}`, data);
  }

  async deleteItem(id: string): Promise&lt;ApiResponse&lt;void&gt;&gt; {
    return http.delete&lt;ApiResponse&lt;void&gt;&gt;(`/items/${id}`);
  }
}

export const itemsService = new ItemsService();
```

### 6.2 Service 约束

✅ **只做 HTTP 请求**  
✅ **返回类型化响应**  
✅ **不包含业务逻辑**  
✅ **不依赖其他 services**  
❌ **不访问 React hooks**  
❌ **不管理状态**  

---

## 7. Store 分层

### 7.1 Store 使用原则

**什么时候使用 Store？**
- 跨多个不相关组件共享的 UI 状态
- 频繁更新的全局 UI 状态
- React Query 不适合的客户端状态

**什么时候不使用 Store？**
- 服务端数据 → 使用 React Query
- 组件内部状态 → 使用 useState/useReducer
- 表单状态 → 使用 react-hook-form

### 7.2 Store 示例

```typescript
// store/useLayoutStore.ts
import { create } from 'zustand';

interface LayoutState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  toggleSidebar: () =&gt; void;
  setTheme: (theme: 'light' | 'dark') =&gt; void;
}

export const useLayoutStore = create&lt;LayoutState&gt;((set) =&gt; ({
  sidebarOpen: true,
  theme: 'light',
  toggleSidebar: () =&gt; set((state) =&gt; ({ sidebarOpen: !state.sidebarOpen })),
  setTheme: (theme) =&gt; set({ theme }),
}));
```

### 7.3 Store 限制

⚠️ **单个 store 不超过 5 个状态**  
⚠️ **不跨 store 依赖**  
⚠️ **不存放服务端数据**  
⚠️ **保持 actions 简单**  

---

## 8. 页面开发规范

### 8.1 页面结构模板

```typescript
// pages/(app)/items/ItemList.tsx
import { useItems, useCreateItem } from '@/hooks/domain/useItems';
import { ItemCard } from '@/components/features/items/ItemCard';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

export function ItemList() {
  const { data: items, isLoading } = useItems({ status: 'active' });
  const createItem = useCreateItem();

  const handleCreate = () =&gt; {
    createItem.mutate({ name: 'New Item' });
  };

  if (isLoading) {
    return &lt;div&gt;Loading...&lt;/div&gt;;
  }

  return (
    &lt;Container&gt;
      &lt;div className="flex justify-between mb-6"&gt;
        &lt;h1&gt;Items&lt;/h1&gt;
        &lt;Button onClick={handleCreate}&gt;Create Item&lt;/Button&gt;
      &lt;/div&gt;
      
      &lt;div className="grid gap-4"&gt;
        {items?.map((item) =&gt; (
          &lt;ItemCard key={item.id} item={item} /&gt;
        ))}
      &lt;/div&gt;
    &lt;/Container&gt;
  );
}
```

### 8.2 页面约束

✅ **薄页面原则** - 只做组合，不做业务  
✅ **使用 domain hooks** - 不直接调用 API  
✅ **使用现成组件** - 不重复造轮子  
❌ **包含复杂业务逻辑**  
❌ **直接调用 API**  
❌ **定义 query keys**  

---

## 9. 组件开发规范

### 9.1 UI 组件规范

```typescript
// components/ui/Button/Button.tsx
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes&lt;HTMLButtonElement&gt; {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef&lt;HTMLButtonElement, ButtonProps&gt;(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) =&gt; {
    const variants = {
      primary: 'bg-blue-600 text-white hover:bg-blue-700',
      secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
      danger: 'bg-red-600 text-white hover:bg-red-700',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };

    return (
      &lt;button
        ref={ref}
        className={cn(
          'rounded-md font-medium transition-colors',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      /&gt;
    );
  }
);
```

### 9.2 组件约束

#### UI 组件
✅ **纯展示** - 无业务逻辑  
✅ **可复用** - 不依赖项目特定代码  
✅ **可配置** - 通过 props 控制行为  
❌ **使用业务 hooks**  
❌ **直接调用 API**  
❌ **依赖项目特定类型**  

#### 业务功能组件
✅ **按领域组织** - 放在对应 features 目录  
✅ **使用 domain hooks** - 封装领域逻辑  
✅ **专注单一职责** - 每个组件做一件事  
❌ **跨领域依赖** - 不引用其他领域代码  

---

## 10. API 调用规范

### 10.1 正确的 API 调用流程

```
Component → Domain Hook → React Query → Query Key → API Service → HTTP Client
```

### 10.2 代码示例

```typescript
// ✅ 正确
import { useItems } from '@/hooks/domain/useItems';

function Component() {
  const { data } = useItems();
}

// ❌ 错误 - 跳过 hook
import { useQuery } from '@tanstack/react-query';
import { itemsService } from '@/api';
import { itemKeys } from '@/query-keys';

function Component() {
  const { data } = useQuery({
    queryKey: itemKeys.list(),
    queryFn: itemsService.getItems,
  });
}

// ❌ 严重错误 - 直接调用
import { itemsService } from '@/api';

function Component() {
  const [data, setData] = useState();
  useEffect(() =&gt; {
    itemsService.getItems().then(setData);
  }, []);
}
```

---

## 11. 性能规范

### 11.1 React Query 性能

✅ **合理设置 staleTime** - 避免频繁重新获取  
✅ **使用 select 减少重渲染** - 只选择需要的数据  
✅ **使用 query invalidation 而非 refetch** - 更精确  
✅ **分页/无限滚动** - 大列表使用分页  

```typescript
// 使用 select
const { data: itemNames } = useItems({
  select: (items) =&gt; items?.map(item =&gt; item.name),
});
```

### 11.2 组件性能

✅ **使用 React.memo** - 纯展示组件  
✅ **使用 useMemo/useCallback** -  expensive 计算  
✅ **避免内联对象/函数** - 作为 props 时  
✅ **列表使用 key** - 正确的 key 管理  

### 11.3 包大小

✅ **代码分割** - 路由级 lazy loading  
✅ **Tree shaking** - 使用 ES modules  
✅ **按需加载** - 大库动态 import  

---

## 12. 命名规范

### 12.1 文件命名

| 类型 | 规范 | 示例 |
|------|------|------|
| Components | PascalCase | `ItemCard.tsx` |
| Hooks | camelCase with use prefix | `useItems.ts` |
| Services | camelCase with .service suffix | `items.service.ts` |
| Types | PascalCase | `item.ts` |
| Utils | camelCase | `utils.ts` |

### 12.2 变量命名

| 类型 | 规范 | 示例 |
|------|------|------|
| Boolean | is/has/can prefix | `isLoading`, `hasPermission` |
| Arrays | plural | `items`, `comments` |
| Functions | verb prefix | `getItem`, `createItem` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRIES`, `API_BASE_URL` |

### 12.3 组件命名

- **容器组件**: `{Name}Container` / `{Name}Page`
- **展示组件**: `{Name}` / `{Name}Card` / `{Name}List`
- **高阶组件**: `with{Name}` / `{Name}Provider`

---

## 13. 代码审查检查清单

### 13.1 架构检查

- [ ] 是否遵循分层架构？
- [ ] 是否有跨层依赖？
- [ ] 是否有循环依赖？
- [ ] Query keys 是否统一管理？
- [ ] API 调用是否通过 domain hooks？

### 13.2 代码质量检查

- [ ] 组件是否超过 200 行？
- [ ] Hook 是否有明确职责？
- [ ] Store 是否过大？
- [ ] 是否有重复代码？
- [ ] 类型是否完整？

### 13.3 性能检查

- [ ] 是否有不必要的重渲染？
- [ ] React Query 配置是否合理？
- [ ] 是否有内存泄漏？
- [ ] 列表 key 是否正确？

---

## 14. 演进指南

### 14.1 添加新功能

1. 在 `types/` 定义类型
2. 在 `api/implementations/` 添加 service
3. 在 `query-keys/` 添加 query keys
4. 在 `query-keys/queryInvalidator.ts` 添加失效方法
5. 在 `hooks/domain/` 添加 domain hook
6. 在 `components/features/` 添加业务组件
7. 在 `pages/` 组合页面

### 14.2 重构原则

- **渐进式重构** - 不要一次性大改
- **保持 API 稳定** - 先兼容再废弃
- **测试覆盖** - 重构前确保有测试
- **小步提交** - 每步都可回滚

---

## 15. 附录：快速参考

### 15.1 什么时候用什么？

| 场景 | 技术方案 |
|------|----------|
| 服务端数据 | React Query + Query Keys |
| 全局 UI 状态 | Zustand Store |
| 组件内状态 | useState / useReducer |
| 表单状态 | react-hook-form |
| 路由导航 | React Router |
| 跨组件通信 | Composition + Props |
| 副作用 | useEffect / React Query |

### 15.2 目录速查

- 想调用 API? → `hooks/domain/`
- 想展示 UI? → `components/ui/`
- 想管理状态? → `store/` 或 React Query
- 想添加类型? → `types/`
- 想写工具函数? → `lib/`

---

**此架构方案已固化，任何修改需经过架构评审。**

