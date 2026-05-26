# Import Path Stabilization Setup

## 🎯 目标

统一整个项目的 import 体系，防止未来目录重构导致大规模路径崩溃。

## 📁 已完成的配置

### 1. TypeScript Path Alias (`tsconfig.json`)

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/api/*": ["src/api/*"],
      "@/components/*": ["src/components/*"],
      "@/hooks/*": ["src/hooks/*"],
      "@/pages/*": ["src/pages/*"],
      "@/layouts/*": ["src/layouts/*"],
      "@/routes/*": ["src/routes/*"],
      "@/store/*": ["src/store/*"],
      "@/services/*": ["src/services/*"],
      "@/auth/*": ["src/auth/*"],
      "@/providers/*": ["src/providers/*"],
      "@/lib/*": ["src/lib/*"],
      "@/styles/*": ["src/styles/*"],
      "@/types/*": ["src/types/*"],
      "@/query-keys/*": ["src/query-keys/*"]
    }
  }
}
```

### 2. Vite Alias (`vite.config.ts`)

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/api': path.resolve(__dirname, './src/api'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/pages': path.resolve(__dirname, './src/pages'),
      '@/layouts': path.resolve(__dirname, './src/layouts'),
      '@/routes': path.resolve(__dirname, './src/routes'),
      '@/store': path.resolve(__dirname, './src/store'),
      '@/services': path.resolve(__dirname, './src/services'),
      '@/auth': path.resolve(__dirname, './src/auth'),
      '@/providers': path.resolve(__dirname, './src/providers'),
      '@/lib': path.resolve(__dirname, './src/lib'),
      '@/styles': path.resolve(__dirname, './src/styles'),
      '@/types': path.resolve(__dirname, './src/types'),
      '@/query-keys': path.resolve(__dirname, './src/query-keys'),
    },
  },
});
```

## ✅ 正确用法

### 推荐使用的导入路径

```typescript
// API 层
import { itemsService } from '@/api';

// 组件
import { Button } from '@/components/ui';
import { ItemCard } from '@/components/features/items';

// Hooks
import { useAuth } from '@/hooks/domain/useAuth';
import { useLostItems } from '@/hooks/domain/useLostItems';

// 页面
import { LostItemsPage } from '@/pages/(app)/items/lost/LostItemsPage';

// 布局
import { AppLayout } from '@/layouts/AppLayout';

// 路由
import { AppRoutes, itemsRoutes } from '@/routes';

// 状态管理
import { useToastStore } from '@/store';

// 工具函数
import { cn } from '@/lib/utils';

// 类型定义
import type { Item } from '@/types/item';

// Query Keys
import { itemKeys } from '@/query-keys';
```

### 类型导入（推荐，更好的 tree-shaking）

```typescript
// ✅ 推荐
import type { Item } from '@/types/item';

// ✅ 也可以（当类型与值一起导入时）
import { Item, getItems } from '@/api';
```

## ❌ 禁止用法

### 深层相对路径（绝对禁止）

```typescript
// ❌ 禁止
import { Button } from '../../../components/ui';
import { useAuth } from '../../../../hooks/domain/useAuth';
import { Item } from '../../types/item';

// ✅ 正确
import { Button } from '@/components/ui';
import { useAuth } from '@/hooks/domain/useAuth';
import type { Item } from '@/types/item';
```

## 📚 快速参考

| 路径别名 | 对应目录 | 用途 |
|---------|---------|------|
| `@/api` | `src/api` | API 层 |
| `@/components` | `src/components` | 组件 |
| `@/hooks` | `src/hooks` | Hooks |
| `@/pages` | `src/pages` | 页面 |
| `@/layouts` | `src/layouts` | 布局 |
| `@/routes` | `src/routes` | 路由配置 |
| `@/store` | `src/store` | 状态管理 |
| `@/services` | `src/services` | 服务 |
| `@/auth` | `src/auth` | 认证系统 |
| `@/providers` | `src/providers` | 上下文提供者 |
| `@/lib` | `src/lib` | 工具函数库 |
| `@/styles` | `src/styles` | 样式文件 |
| `@/types` | `src/types` | 类型定义 |
| `@/query-keys` | `src/query-keys` | Query Keys 管理 |

## 🛠️ 项目检查

已确认项目中**没有使用深层相对路径**（../../...），所有导入都已使用 `@/` 前缀。

## ✨ 优势

1. **稳定性** - 重构目录结构不会破坏导入路径
2. **清晰** - 一眼就能看出是项目内部模块
3. **统一** - 全项目一致的导入风格
4. **更好的 IDE 支持** - 自动补全和跳转更精准
