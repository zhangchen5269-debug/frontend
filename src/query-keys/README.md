
# React Query Key Management System

生产级的 Query Key 管理系统，提供类型安全的、可维护的查询键管理方案。

## 架构概览

```
src/query-keys/
├── queryKeyFactory.ts      # 核心工厂类和构建器
├── authKeys.ts             # 认证相关 Query Keys
├── itemsKeys.ts            # 物品相关 Query Keys
├── commentsKeys.ts         # 评论相关 Query Keys
├── notificationsKeys.ts    # 通知相关 Query Keys
├── queryInvalidator.ts     # 查询失效服务
├── optimisticUpdates.ts    # 乐观更新工具
└── index.ts                # 统一导出
```

## 核心概念

### 1. QueryKeyFactory

QueryKeyFactory 是一个泛型工厂类，用于创建标准化的 Query Key 集合。

```typescript
import { QueryKeyFactory } from './queryKeyFactory';

// 创建基础工厂
const itemFactory = new QueryKeyFactory&lt;Item, string, ItemFilters, ItemSearch&gt;('items');

// 使用
itemFactory.all()              // ['items']
itemFactory.lists()            // ['items', 'list']
itemFactory.list(params)       // ['items', 'list', { page: 1, limit: 20 }]
itemFactory.details()          // ['items', 'detail']
itemFactory.detail(id)         // ['items', 'detail', 'item-123']
itemFactory.infinite(params)   // ['items', 'infinite', { ... }]
itemFactory.search(query)      // ['items', 'search', 'keyword']
```

### 2. KeySuffix

标准化的 key 后缀枚举，确保所有 query key 结构一致：

```typescript
enum KeySuffix {
  LIST = 'list',
  DETAIL = 'detail',
  INFINITE = 'infinite',
  SEARCH = 'search',
  FILTER = 'filter',
  // ... 更多
}
```

### 3. QueryInvalidator

系统化的查询失效服务，提供类型安全的失效方法：

```typescript
import { useQueryInvalidator } from '@/hooks/useQueryUtils';

function SomeComponent() {
  const invalidator = useQueryInvalidator();
  
  const handleUpdate = () =&gt; {
    // 精确失效单个详情
    invalidator.items.invalidateItem('item-123');
    
    // 失效所有列表
    invalidator.items.invalidateAllItems();
    
    // 按前缀失效
    invalidator.items.invalidateItemLists();
  };
}
```

### 4. OptimisticUpdate

乐观更新工具集，提供常用的更新模式：

```typescript
import { useOptimisticUpdate } from '@/hooks/useQueryUtils';
import { itemKeys } from '@/query-keys';

function SomeComponent() {
  const { createToggleOptimisticUpdate } = useOptimisticUpdate();
  
  const mutation = useMutation({
    mutationFn: toggleBookmark,
    ...createToggleOptimisticUpdate({
      getQueryKey: (id) =&gt; itemKeys.detail(id),
      updater: (item) =&gt; ({
        ...item,
        isBookmarked: !item.isBookmarked,
      }),
    }),
  });
}
```

## 使用指南

### 1. 定义新的 Domain Query Keys

在 `src/query-keys/` 下创建新文件：

```typescript
// src/query-keys/ordersKeys.ts
import { QueryKeyFactory, queryKey } from './queryKeyFactory';
import type { Order, OrderFilters, OrderSearch } from '@/types/order';

const factory = new QueryKeyFactory&lt;Order, string, OrderFilters, OrderSearch&gt;('orders');

export const orderKeys = {
  ...factory,
  
  // 扩展特定于订单的方法
  pending: () =&gt; queryKey('orders', 'pending').build(),
  history: (params?: { limit?: number }) =&gt; 
    queryKey('orders', 'history', params || {}).build(),
  status: (orderId: string) =&gt; 
    queryKey('orders', 'status', orderId).build(),
};
```

### 2. 在 Hooks 中使用

```typescript
// src/hooks/useOrders.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { orderKeys } from '@/query-keys';
import { useQueryInvalidator, useOptimisticUpdate } from './useQueryUtils';

export const useOrders = (params?: OrderFilters) =&gt; {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () =&gt; ordersService.getOrders(params),
  });
};

export const useUpdateOrderStatus = () =&gt; {
  const invalidator = useQueryInvalidator();
  const { createDetailOptimisticUpdate } = useOptimisticUpdate();
  
  return useMutation({
    mutationFn: ({ id, status }) =&gt; ordersService.updateStatus(id, status),
    ...createDetailOptimisticUpdate({
      getQueryKey: (variables) =&gt; orderKeys.detail(variables.id),
      updater: (order, variables) =&gt; ({
        ...order,
        status: variables.status,
      }),
      onSettled: (data, error, variables) =&gt; {
        invalidator.orders.invalidateOrder(variables.id);
        invalidator.orders.invalidateOrderLists();
      },
    }),
  });
};
```

### 3. 在 QueryInvalidator 中添加新 Domain

编辑 `src/query-keys/queryInvalidator.ts`：

```typescript
export class QueryInvalidator {
  // ... 现有代码
  
  // 添加新的 domain 方法
  orders = {
    invalidateAll: () =&gt; this.invalidateByKey(orderKeys.all()),
    invalidateOrder: (orderId: string) =&gt; 
      this.invalidateByKey(orderKeys.detail(orderId)),
    invalidateOrderLists: () =&gt; 
      this.invalidateByKey(orderKeys.lists(), { strategy: InvalidationStrategy.PREFIX }),
    invalidatePendingOrders: () =&gt; 
      this.invalidateByKey(orderKeys.pending()),
  };
}
```

## 最佳实践

### 1. 永远不要手写 Query Key

```typescript
// ❌ 不要这样做
useQuery({
  queryKey: ['items', 'list', { page: 1 }],
  // ...
});

// ✅ 这样做
useQuery({
  queryKey: itemKeys.list({ page: 1 }),
  // ...
});
```

### 2. 使用 QueryInvalidator 而非直接调用 invalidateQueries

```typescript
// ❌ 不要这样做
const queryClient = useQueryClient();
queryClient.invalidateQueries({ queryKey: ['items'] });

// ✅ 这样做
const invalidator = useQueryInvalidator();
invalidator.items.invalidateAllItems();
```

### 3. 乐观更新时正确处理回滚

```typescript
// ✅ 正确的模式
const mutation = useMutation({
  mutationFn: updateItem,
  onMutate: async (variables) =&gt; {
    await queryClient.cancelQueries({ queryKey: itemKeys.detail(variables.id) });
    const previous = queryClient.getQueryData(itemKeys.detail(variables.id));
    
    // 乐观更新
    queryClient.setQueryData(itemKeys.detail(variables.id), updatedData);
    
    return { previous };
  },
  onError: (error, variables, context) =&gt; {
    // 回滚
    if (context?.previous) {
      queryClient.setQueryData(itemKeys.detail(variables.id), context.previous);
    }
  },
  onSettled: (data, error, variables) =&gt; {
    // 确保最终一致性
    queryClient.invalidateQueries({ queryKey: itemKeys.detail(variables.id) });
  },
});
```

### 4. 合理组织 Query Key 层级

```
[domain] → [type] → [id] → [params]
  ↓         ↓        ↓       ↓
'items'   'list'    -     { page: 1 }
'items'  'detail' '123'      -
'items' 'infinite' -     { cursor: 'abc' }
```

### 5. 使用类型安全

```typescript
// ✅ TypeScript 会自动检查类型
itemKeys.detail('123'); // 正确
itemKeys.detail(123);   // ❌ TypeScript 错误

itemKeys.list({ status: 'active' }); // 正确
itemKeys.list({ invalid: 'value' }); // ❌ TypeScript 错误
```

## 查询失效策略

### 1. 精确失效 (EXACT)

只失效完全匹配的 query key：

```typescript
invalidator.items.invalidateItem('123');
```

### 2. 前缀失效 (PREFIX)

失效所有以该前缀开头的 query keys：

```typescript
invalidator.items.invalidateItemLists(); // 失效所有 items list 查询
```

### 3. 全部失效 (ALL)

失效该 domain 下的所有查询：

```typescript
invalidator.items.invalidateAllItems();
```

## 分页缓存

使用 QueryKeyFactory 的 list 和 infinite 方法自动处理分页缓存：

```typescript
// 每一页都是独立的缓存
itemKeys.list({ page: 1, limit: 20 });
itemKeys.list({ page: 2, limit: 20 });

// 可以单独失效某一页，或全部失效
invalidator.items.invalidateItemList({ page: 1, limit: 20 });
invalidator.items.invalidateItemLists();
```

## 依赖关系

当一个查询依赖另一个查询的数据时：

```typescript
const { data: user } = useQuery({
  queryKey: authKeys.profile(),
  queryFn: getProfile,
});

const { data: orders } = useQuery({
  queryKey: orderKeys.list({ userId: user?.id }),
  queryFn: () =&gt; getOrders(user?.id),
  enabled: !!user?.id, // 确保依赖数据存在
});
```

## 局部刷新

使用 setQueryData 直接更新缓存，避免全量重新获取：

```typescript
const { data: item } = useQuery({
  queryKey: itemKeys.detail('123'),
  queryFn: getItem,
});

const updateViewCount = () =&gt; {
  queryClient.setQueryData(itemKeys.detail('123'), (prev) =&gt; 
    prev ? { ...prev, viewCount: prev.viewCount + 1 } : prev
  );
};
```

## 文件结构总结

| 文件 | 职责 |
|------|------|
| `queryKeyFactory.ts` | 核心工厂类、KeySuffix、QueryKeyBuilder |
| `authKeys.ts` | 认证相关查询键 |
| `itemsKeys.ts` | 物品相关查询键 |
| `commentsKeys.ts` | 评论相关查询键 |
| `notificationsKeys.ts` | 通知相关查询键 |
| `queryInvalidator.ts` | 系统化查询失效 |
| `optimisticUpdates.ts` | 乐观更新工具 |
| `index.ts` | 统一导出 |

