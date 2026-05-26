# Page Skeleton System - Complete Guide

## Overview

The Page Skeleton System provides a unified, stable, and extensible structure layer for all business pages. It's built on top of the existing infrastructure:

- Auth System
- Route Guards
- Layout System
- React Query
- Zustand
- Design System

## Architecture Principles

### Core Rules

1. **All business pages MUST use PageContainer as the base**
2. **Page Headers must be unified**
3. **Page spacing must be consistent**
4. **Loading/Error/Empty states must be unified**
5. **Page structure must be extensible**
6. **Page layout must be responsive**

### UI Standards

- Black & white modern style
- Apple + Linear aesthetic
- Dark mode support
- Consistent border radius
- Consistent shadows
- Consistent animations
- Consistent spacing system

### Component Architecture

```
pages/
└── _components/
    ├── types.ts                    # Types & constants
    ├── LoadingSkeleton/            # Skeleton components
    ├── StatusStates/               # Empty, Error, etc.
    ├── PageContainer/              # Container components
    ├── PageHeader/                 # Header components
    ├── PageTabs/                   # Tab components
    ├── FilterBar/                  # Filter & search
    ├── ActionBar/                  # Action bar
    ├── ResponsiveGrid/             # Grid layouts
    ├── index.ts                    # Unified exports
    └── PAGE_TEMPLATE.tsx           # Development templates
```

## Components

### 1. PageContainer

Base container for all pages with automatic padding and responsive behavior.

```tsx
import { PageContainer } from '@/pages/_components'

function MyPage() {
  return (
    <PageContainer>
      {/* Page content */}
    </PageContainer>
  )
}
```

**Props:**
- `withPadding` (default: true) - Add padding
- `maxWidth` ('sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full') - Max width constraint
- `className` - Custom classes

### 2. PageHeader

Standard page header with breadcrumbs, title, description, and actions.

```tsx
import { PageHeader } from '@/pages/_components'

function MyPage() {
  return (
    <PageHeader
      title="页面标题"
      description="页面描述"
      breadcrumbs={[
        { label: '首页', href: '/' },
        { label: '列表页', href: '/list' },
        { label: '当前页' },
      ]}
      actions={<Button>新建</Button>}
    />
  )
}
```

**Props:**
- `title` (required) - Page title
- `description` - Page description
- `breadcrumbs` - Navigation breadcrumb
- `actions` - Action buttons on the right
- `titleSize` ('sm' | 'md' | 'lg' | 'xl') - Title size
- `className` - Custom classes

### 3. Section & Card

Structural components for page sections and cards.

```tsx
import { Section, Card, Stack } from '@/pages/_components'

function MyPage() {
  return (
    <Stack gap="lg">
      <Section
        title="基本信息"
        description="账户详细信息"
        action={<Button>编辑</Button>}
      >
        <Card>
          Content here
        </Card>
      </Section>
    </Stack>
  )
}
```

**Card Variants:**
- `elevated` - With shadow and border (default)
- `outlined` - Border only
- `ghost` - No background

### 4. LoadingSkeleton

Skeleton components for loading states.

```tsx
import { Skeleton, PageSkeleton, SkeletonCard, SkeletonListItem } from '@/pages/_components'

// Basic skeleton
<Skeleton width={100} height={20} />

// Page skeleton
<PageSkeleton showHeader tabs filterBar gridItems={6} />

// Card skeleton
<SkeletonCard showImage showHeader lines={3} />

// List item skeleton
<SkeletonListItem showAvatar showMeta lines={2} />
```

**Variants:**
- `text` - For text lines
- `circular` - For avatars
- `rectangular` - For images/blocks
- `rounded` - Default rounded shape

**Animations:**
- `wave` - Shimmer effect (default)
- `pulse` - Pulse effect
- `none` - No animation

### 5. Status States

Unified status components for Empty, Error, No Results, etc.

```tsx
import { EmptyState, ErrorState, NoResults, Unauthorized, Maintenance } from '@/pages/_components'

// Empty state
<EmptyState
  title="暂无数据"
  description="创建您的第一个项目"
  icon={<Icon />}
  action={{ label: '新建', onClick: handleCreate }}
/>

// Error state
<ErrorState
  title="加载失败"
  message="网络连接失败"
  error={error}
  onRetry={handleRetry}
/>

// No results
<NoResults
  searchQuery={query}
  onClearFilters={handleClear}
/>
```

### 6. PageTabs

Tab navigation component with multiple variants.

```tsx
import { PageTabs } from '@/pages/_components'

function MyPage() {
  const tabs = [
    {
      id: 'all',
      label: '全部',
      badge: 10,
      content: <div>All items</div>,
    },
    {
      id: 'active',
      label: '进行中',
      content: <div>Active items</div>,
    },
  ]

  return <PageTabs tabs={tabs} variant="underline" />
}
```

**Variants:**
- `underline` - Underline style (default)
- `pills` - Pill buttons
- `boxed` - Boxed buttons

### 7. FilterBar & SearchBar

Search and filter components.

```tsx
import { SearchBar, FilterBar } from '@/pages/_components'

function MyPage() {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({})

  return (
    <>
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="搜索..."
        debounceMs={300}
      />

      <FilterBar
        filters={[
          {
            id: 'status',
            label: '状态',
            options: [
              { value: 'all', label: '全部' },
              { value: 'active', label: '进行中' },
            ],
          },
        ]}
        values={filters}
        onChange={(id, value) => setFilters({ ...filters, [id]: value })}
      />
    </>
  )
}
```

### 8. ActionBar

Action bar for bulk operations and quick actions.

```tsx
import { ActionBar, BulkActionBar, SelectAllBar } from '@/pages/_components'

function MyPage() {
  const [selected, setSelected] = useState<string[]>([])

  return (
    <>
      <ActionBar
        left={<SearchBar />}
        right={
          <>
            <Button>新建</Button>
            <Button variant="outline">导出</Button>
          </>
        }
      />

      {selected.length > 0 && (
        <BulkActionBar
          selectedCount={selected.length}
          onClearSelection={() => setSelected([])}
          actions={[
            { label: '删除', onClick: handleDelete, variant: 'destructive' },
            { label: '移动', onClick: handleMove },
          ]}
        />
      )}
    </>
  )
}
```

### 9. ResponsiveGrid

Responsive grid layouts.

```tsx
import { ResponsiveGrid, AutoFitGrid, MasonryGrid, ListView } from '@/pages/_components'

// Responsive grid
<ResponsiveGrid
  cols={{ mobile: 1, tablet: 2, desktop: 4 }}
  gap={{ mobile: 'md', tablet: 'md', desktop: 'lg' }}
>
  {items.map(item => <Card key={item.id}>{item.content}</Card>)}
</ResponsiveGrid>

// Auto-fit grid
<AutoFitGrid minItemWidth="300px">
  {items}
</AutoFitGrid>

// Masonry grid
<MasonryGrid columns={{ mobile: 1, tablet: 2, desktop: 3 }}>
  {items}
</MasonryGrid>

// List view
<ListView>
  {items.map(item => (
    <ListItem actions={<Button>查看</Button>}>
      <div>Item content</div>
    </ListItem>
  ))}
</ListView>
```

### 10. Layout Helpers

Flexbox and spacing utilities.

```tsx
import { Stack, Inline, Flex } from '@/pages/_components'

// Vertical stack
<Stack gap="md">
  <div>Item 1</div>
  <div>Item 2</div>
</Stack>

// Horizontal inline
<Inline gap="md" align="center">
  <Button>Action</Button>
  <span>Text</span>
</Inline>

// Custom flex
<Flex direction="col" justify="between" align="center" gap="lg">
  <div>Content</div>
</Flex>
```

## Spacing System

### Page Spacing

| Breakpoint | Padding | Gap |
|------------|---------|-----|
| Mobile (default) | `p-4` | `gap-4` |
| Tablet (`md`) | `p-6` | `gap-6` |
| Desktop (`lg`) | `p-8` | `gap-8` |

### Component Spacing

| Size | Value | Tailwind Class |
|------|-------|----------------|
| `xs` | 4px | `gap-1` |
| `sm` | 8px | `gap-2` |
| `md` | 16px | `gap-4` |
| `lg` | 24px | `gap-6` |
| `xl` | 32px | `gap-8` |

## Typography

| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| Page Title | `text-2xl` | `font-bold` | `leading-tight` |
| Section Title | `text-lg` | `font-semibold` | `leading-tight` |
| Body | `text-sm` | `font-normal` | `leading-normal` |
| Caption | `text-xs` | `font-normal` | `leading-normal` |

## Border Radius

| Variant | Class | Usage |
|---------|-------|-------|
| `sm` | `rounded-sm` | Small elements |
| `md` | `rounded-md` | Default |
| `lg` | `rounded-lg` | Cards, modals |
| `xl` | `rounded-xl` | Large cards |
| `2xl` | `rounded-2xl` | Extra large |
| `full` | `rounded-full` | Avatars, badges |

## Shadows

| Variant | Class | Usage |
|---------|-------|-------|
| `sm` | `shadow-sm` | Subtle elevation |
| `md` | `shadow-md` | Default cards |
| `lg` | `shadow-lg` | Dropdowns, popovers |
| `xl` | `shadow-xl` | Modals |

## Animation Standards

### Durations

| Name | Duration | Usage |
|------|----------|-------|
| `fast` | 150ms | Hover effects |
| `normal` | 300ms | Page transitions |
| `slow` | 500ms | Modal opens |

### Usage

```tsx
import { motion } from 'framer-motion'
import { prefersReducedMotion } from '@/lib/design-system'

const shouldAnimate = !prefersReducedMotion()

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={shouldAnimate ? { opacity: 1, y: 0 } : {}}
  transition={{ duration: 0.3 }}
/>
```

## Best Practices

### DO

✅ Use PageContainer as the base for all pages  
✅ Use PageHeader for page titles  
✅ Use Skeleton for loading states  
✅ Use EmptyState/ErrorState for status displays  
✅ Use responsive props for grid layouts  
✅ Keep components pure (no business logic)  
✅ Follow spacing system constants  

### DON'T

❌ Don't use custom padding/margin values  
❌ Don't create custom skeletons  
❌ Don't hardcode spacing  
❌ Don't skip loading states  
❌ Don't use magic numbers for sizes  
❌ Don't put business logic in skeleton components  

## Complete Page Example

```tsx
import { useState } from 'react'
import {
  PageContainer,
  PageHeader,
  PageTabs,
  SearchBar,
  FilterBar,
  ActionBar,
  ResponsiveGrid,
  Card,
  EmptyState,
  ErrorState,
  PageSkeleton,
  Stack,
  Inline,
} from '@/pages/_components'
import { Button } from '@/components/ui'
import { Plus, RefreshCw } from 'lucide-react'

export function ItemsPage() {
  // State
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({})
  const [activeTab, setActiveTab] = useState('all')

  // Data fetching would go here with React Query

  const tabs = [
    {
      id: 'all',
      label: '全部',
      content: (
        <Stack gap="lg">
          <ActionBar
            left={<SearchBar value={searchQuery} onChange={setSearchQuery} />}
            right={
              <Inline gap="md">
                <Button variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-1" />
                  刷新
                </Button>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  新建
                </Button>
              </Inline>
            }
          />

          <ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 3 }}>
            {/* Items would be mapped here */}
          </ResponsiveGrid>
        </Stack>
      ),
    },
    {
      id: 'my',
      label: '我的',
      content: <div>My items content</div>,
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="物品列表"
        description="管理所有物品"
        breadcrumbs={[
          { label: '首页', href: '/' },
          { label: '物品' },
        ]}
      />

      <PageTabs tabs={tabs} />
    </PageContainer>
  )
}
```

## Testing Checklist

Before committing:

- [ ] Page uses PageContainer
- [ ] Page uses PageHeader with breadcrumbs
- [ ] Loading state shows Skeleton
- [ ] Empty state shows EmptyState
- [ ] Error state shows ErrorState
- [ ] All spacing uses constants
- [ ] Grid is responsive
- [ ] Animations respect reduced motion
- [ ] No hardcoded values

## Future Extensions

When adding new components:

1. Follow the existing patterns
2. Keep components pure
3. Add to types.ts if needed
4. Export from index.ts
5. Document in this file
6. Create example in PAGE_TEMPLATE.tsx
