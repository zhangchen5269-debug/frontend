# Import Path 最佳实践指南

## 🎯 目标

统一整个项目的 import 体系，防止未来目录重构导致大规模路径崩溃。

## 📁 目录结构与路径映射

| 路径别名 | 目录 | 说明 |
|----------|------|------|
| `@/api` | `src/api` | API 层 |
| `@/components` | `src/components` | 通用组件 |
| `@/hooks` | `src/hooks` | 通用 Hooks |
| `@/pages` | `src/pages` | 页面组件 |
| `@/layouts` | `src/layouts` | 布局组件 |
| `@/routes` | `src/routes` | 路由配置 |
| `@/store` | `src/store` | 状态管理 |
| `@/services` | `src/services` | 业务服务 |
| `@/auth` | `src/auth` | 认证系统 |
| `@/providers` | `src/providers` | 上下文提供者 |
| `@/lib` | `src/lib` | 工具库 |
| `@/styles` | `src/styles` | 样式文件 |
| `@/types` | `src/types` | TypeScript 类型 |
| `@/query-keys` | `src/query-keys` | React Query Keys |

## ✅ 正确用法示例

### API 层导入
```typescript
// ✅ 正确
import { itemsService } from '@/api'

// ✅ 更明确的导入
import { itemsService } from '@/api/implementations/items.service'
```

### 组件导入
```typescript
// ✅ 正确
import { Button, Input } from '@/components/ui'
import { ItemCard } from '@/components/features/items'
```

### Hooks 导入
```typescript
// ✅ 正确
import { useLostItems } from '@/hooks/domain/useLostItems'
import { useAuth } from '@/hooks/domain/useAuth'
```

### 页面导入
```typescript
// ✅ 正确
import { LostItemsPage } from '@/pages/(app)/items/lost/LostItemsPage'
import { PageContainer } from '@/pages/_components'
```

### 布局导入
```typescript
// ✅ 正确
import { AppLayout } from '@/layouts/AppLayout'
```

### 路由导入
```typescript
// ✅ 正确
import { AppRoutes, itemsRoutes } from '@/routes'
```

### 状态管理导入
```typescript
// ✅ 正确
import { useAuthStore } from '@/store'
import { useToastStore } from '@/store'
```

### 类型导入
```typescript
// ✅ 正确
import type { Item, ItemSearchParams } from '@/types/item'
```

### Query Keys 导入
```typescript
// ✅ 正确
import { itemKeys } from '@/query-keys'
```

## ❌ 禁止用法

### 深层相对路径
```typescript
// ❌ 绝对禁止
import { Button } from '../../../components/ui'
import { useAuth } from '../../../../hooks/domain'
import { Item } from '../../types/item'

// ✅ 正确
import { Button } from '@/components/ui'
import { useAuth } from '@/hooks/domain/useAuth'
import type { Item } from '@/types/item'
```

### 不一致的导入风格
```typescript
// ❌ 禁止混合
import { Button } from '@/components/ui'
import Input from '../../components/Input'

// ✅ 统一使用 Alias
import { Button, Input } from '@/components/ui'
```

## 📋 类型导入最佳实践

### 使用 type-only imports
```typescript
// ✅ 正确（推荐，更好的 tree-shaking）
import type { Item } from '@/types/item'
import type { ApiResponse } from '@/types/api'

// ✅ 也可以（当类型与值一起导入时）
import { Item, getItems } from '@/api'
```

## 🔧 配置文件说明

### tsconfig.json
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/api/*": ["src/api/*"],
      "@/components/*": ["src/components/*"],
      // ... 其他配置
    }
  }
}
```

### vite.config.ts
```typescript
import path from 'path'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/api': path.resolve(__dirname, './src/api'),
      // ... 其他配置
    }
  }
})
```

## 📦 导入顺序规范（可选但推荐）

```typescript
// 1. 第三方库
import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'

// 2. 类型导入
import type { Item } from '@/types/item'

// 3. 内部模块
import { itemsService } from '@/api'
import { useAuth } from '@/hooks/domain/useAuth'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
```

## ⚡ 为什么使用 Path Aliases

### 优点
1. **稳定** - 重构目录结构不会破坏引用
2. **清晰** - 一眼看出是项目内部模块
3. **一致** - 全项目统一的导入风格
4. **更好的 IDE 支持** - 自动补全和跳转更精准

### 示例对比

**Without Alias (混乱)**
```
../../../../components
../../../api/services
../../hooks
../types
```

**With Alias (清晰)**
```
@/components
@/api
@/hooks
@/types
```

## 🚀 ESLint 规则（可选）

可以添加 ESLint 规则来强制使用 aliases：

```json
{
  "rules": {
    "no-restricted-imports": ["error", {
      "patterns": [
        {
          "group": ["../../*", "../../../*"],
          "message": "Use '@/...' instead of deep relative paths"
        }
      ]
    }]
  }
}
```

## 📝 检查清单

- [x] 使用 @/ 前缀代替深层相对路径
- [x] 所有类型使用 `import type`（如无值导入）
- [x] 导入路径清晰、统一
- [x] tsconfig.json 和 vite.config.ts 配置一致
- [x] 没有 ../.. 或 ../../../ 的导入

## 🔍 快速参考卡

### 常用路径速查

```
API:            @/api
UI 组件:        @/components/ui
业务组件:      @/components/features
Hooks:          @/hooks
  - domain:     @/hooks/domain
  - primitives: @/hooks/primitive
页面:           @/pages
布局:           @/layouts
路由:           @/routes
状态:           @/store
类型:           @/types
工具:           @/lib
Query Keys:    @/query-keys
认证:           @/auth
```
