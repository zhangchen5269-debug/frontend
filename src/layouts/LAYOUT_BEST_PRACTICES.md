# Layout System Best Practices

## Overview

The layout system is designed to prevent:
- Navbar click issues
- DOM overlay problems
- z-index chaos
- pointer-events conflicts
- stacking context issues
- overflow clipping issues

## Z-Index Management

### Always use constants from `@/lib/design-system`

**✅ DO:**
```typescript
import { Z_INDEX } from '@/lib/design-system'

<div className={`z-[${Z_INDEX.NAVBAR}]`} />
```

**❌ DON'T:**
```typescript
// Magic numbers are forbidden!
<div className="z-40" />
```

### Z-Index Hierarchy (from lowest to highest)

| Layer | Z-Index | Purpose |
|-------|---------|---------|
| `Z_INDEX.CONTENT` | 0 | Normal page content |
| `Z_INDEX.SIDEBAR` | 10 | Sidebar navigation |
| `Z_INDEX.NAVBAR` | 40 | Top navbar (always on top) |
| `Z_INDEX.DROPDOWN` | 50 | Dropdown menus, popovers |
| `Z_INDEX.MODAL` | 100 | Modals and dialogs |
| `Z_INDEX.TOAST` | 150 | Toasts and notifications |
| `Z_INDEX.LOADING` | 200 | Loading overlays |

### Key Rules for Z-Index

1. **Navbar is always highest interactive element** - it sits above everything except modals/toasts
2. **Sidebar sits below navbar** - never let sidebar content overlap navbar
3. **Dropdowns are above navbar** - user menus need to be clickable
4. **Modals are highest user-interactive elements** - they block all other interactions
5. **Toasts are always visible** - they float above everything

## Layout Components

### AppLayout

Main application layout with navbar and sidebar.

**Usage:**
```tsx
import { AppLayout } from '@/layouts'

function App() {
  return <AppLayout />
}
```

**Props:**
- `showNavbar` (default: true) - Show/hide navbar
- `showSidebar` (default: true) - Show/hide sidebar

### MainLayout

For authenticated pages (alias for AppLayout with navbar + sidebar).

```tsx
import { MainLayout } from '@/layouts'

function DashboardPage() {
  return <MainLayout>Dashboard content</MainLayout>
}
```

### AuthLayout

For login/signup pages - centered, no navbar/sidebar.

```tsx
import { AuthLayout } from '@/layouts'

function LoginPage() {
  return <AuthLayout>Login form</AuthLayout>
}
```

### EmptyLayout

For pages needing full control (no automatic layout).

```tsx
import { EmptyLayout } from '@/layouts'

function CustomPage() {
  return <EmptyLayout>Full width content</EmptyLayout>
}
```

## Navbar Component

### Usage

```tsx
import { Navbar } from '@/components/layout/Navbar'

<Navbar
  logo={<Logo />}
  links={[{ path: '/', label: 'Home' }]}
  showThemeToggle={true}
  showUserMenu={true}
/>
```

### Key Features

- Fixed positioning (`fixed top-0 left-0 right-0`)
- Always on top via `Z_INDEX.NAVBAR`
- Responsive (mobile menu, desktop nav)
- Theme toggle
- User menu
- Mobile hamburger menu

### Rules for Navbar

1. **Never nest navbar inside another container** - it should be top-level
2. **Never set overflow: hidden on parent containers** - it will clip dropdowns
3. **Never use transform on parent containers** - it creates new stacking context

## Sidebar Component

### Usage

```tsx
import { Sidebar } from '@/components/layout/Sidebar'

<Sidebar
  links={[
    { path: '/', label: 'Home', icon: <Home /> }
  ]}
/>
```

### Key Features

- Fixed positioning, starts below navbar (`top-16`)
- Collapsible on desktop
- Overlay on mobile
- Proper z-index (`Z_INDEX.SIDEBAR`)
- Smooth animations with reduced motion support

### Rules for Sidebar

1. **Never let sidebar content go above navbar** - it's positioned at `top-16`
2. **Always use backdrop on mobile** - provides proper click-outside behavior
3. **Never add z-index higher than navbar** - follows z-index hierarchy

## Portal System

For overlay components (modals, toasts), always use portals.

### ModalPortal

```tsx
import { ModalPortal } from '@/components/portal'

function MyModal() {
  return (
    <ModalPortal>
      <div className={`z-[${Z_INDEX.MODAL}]`}>
        Modal content
      </div>
    </ModalPortal>
  )
}
```

### ToastPortal

```tsx
import { ToastPortal } from '@/components/portal'

function ToastContainer() {
  return (
    <ToastPortal>
      <div className={`z-[${Z_INDEX.TOAST}]`}>
        Toasts
      </div>
    </ToastPortal>
  )
}
```

### Rules for Portals

1. **Always use portals for overlays** - avoids stacking context issues
2. **Never nest portals inside scrollable containers** - they attach to body
3. **Always lock body scroll for modals** - prevents background scrolling

## Animation System

### Use design-system constants

```tsx
import { ANIMATION, prefersReducedMotion } from '@/lib/design-system'

const shouldAnimate = !prefersReducedMotion()
const duration = shouldAnimate ? ANIMATION.NORMAL : 0
```

### Animation Durations

| Constant | Duration | Usage |
|----------|----------|-------|
| `ANIMATION.FAST` | 150ms | Hover effects, micro-interactions |
| `ANIMATION.NORMAL` | 300ms | Sidebar, nav transitions |
| `ANIMATION.SLOW` | 500ms | Page transitions, modals |

### Rules for Animations

1. **Always respect reduced motion preference** - accessibility first
2. **Never use motion for critical interactions** - animation shouldn't block functionality
3. **Keep layout-animations minimal** - prefer opacity/transform over layout changes
4. **Never use transform on fixed elements' parents** - breaks fixed positioning

## Layout State Management

### Using useLayout hook

```tsx
import { useLayout } from '@/providers/LayoutProvider'

function MyComponent() {
  const {
    sidebarOpen,
    sidebarCollapsed,
    mobileMenuOpen,
    isMobile,
    isTablet,
    isDesktop,
    toggleSidebar,
    toggleSidebarCollapsed,
    toggleMobileMenu,
  } = useLayout()
  
  return null
}
```

### Rules for Layout State

1. **Let LayoutProvider manage responsive state** - don't duplicate window.resize listeners
2. **Use selectors for performance** - only subscribe to needed state
3. **Persist sidebar collapsed preference** - it's already handled

## Responsive Design

### Breakpoints (from `LAYOUT` constants)

```typescript
LAYOUT.BREAKPOINT_MOBILE  // 768px
LAYOUT.BREAKPOINT_TABLET  // 1024px
LAYOUT.BREAKPOINT_DESKTOP // 1280px
```

### Rules for Responsive Design

1. **Mobile-first approach** - use `md:` prefix for desktop styles
2. **Use `isMobile`/`isDesktop` from useLayout** - don't reimplement
3. **Sidebar collapses on mobile** - never show persistent sidebar on mobile

## Common Pitfalls to Avoid

### ❌ Problem: Navbar dropdowns get clipped

```tsx
// ❌ Bad - Parent has overflow: hidden
<div className="overflow-hidden">
  <Navbar />  {/* Dropdowns will be clipped! */}
</div>
```

```tsx
// ✅ Good - Navbar is top-level
<div>
  <Navbar />
  <div className="overflow-hidden">Content</div>
</div>
```

### ❌ Problem: Transform breaks fixed positioning

```tsx
// ❌ Bad - Parent has transform
<div className="transform scale-95">
  <Navbar />  {/* Fixed positioning will break! */}
</div>
```

```tsx
// ✅ Good - Transform not on navbar parent
<Navbar />
<div className="transform scale-95">Content</div>
```

### ❌ Problem: Magic z-index numbers

```tsx
// ❌ Bad - Magic number
<div className="z-40" />
```

```tsx
// ✅ Good - Use constant
import { Z_INDEX } from '@/lib/design-system'
<div className={`z-[${Z_INDEX.NAVBAR}]`} />
```

### ❌ Problem: Ignoring reduced motion

```tsx
// ❌ Bad - Always animating
<motion.div animate={{ x: 100 }} />
```

```tsx
// ✅ Good - Respects user preference
import { prefersReducedMotion } from '@/lib/design-system'

const shouldAnimate = !prefersReducedMotion()
<motion.div animate={shouldAnimate ? { x: 100 } : {}} />
```

## Directory Structure

```
src/
├── layouts/
│   ├── AppLayout.tsx          # Main layout component
│   ├── index.ts               # Exports
│   └── LAYOUT_BEST_PRACTICES.md  # This file
├── components/
│   ├── layout/
│   │   ├── Navbar/
│   │   │   ├── Navbar.tsx
│   │   │   └── index.ts
│   │   └── Sidebar/
│   │       ├── Sidebar.tsx
│   │       └── index.ts
│   └── portal/
│       ├── Portal.tsx
│       └── index.ts
├── providers/
│   └── LayoutProvider.tsx
├── store/
│   └── useLayoutStore.ts
└── lib/
    └── design-system.ts  # Z_INDEX, LAYOUT, ANIMATION constants
```

## Testing Checklist

Before committing layout changes:

- [ ] Navbar is always on top, not overlapped by anything
- [ ] Navbar dropdowns are fully visible and clickable
- [ ] Sidebar doesn't cover navbar on any screen size
- [ ] Modals appear above all other content
- [ ] Toasts are always visible and don't get stuck
- [ ] Mobile sidebar overlay works correctly
- [ ] Animations respect reduced motion preference
- [ ] No layout shift when sidebar opens/closes
- [ ] All links in navbar/sidebar are clickable
- [ ] Body scroll is locked when modal is open
- [ ] Works on all breakpoints (mobile, tablet, desktop)

## Performance Considerations

1. **Use layout selectors** - avoid re-rendering entire app on sidebar toggle
2. **Keep animations smooth** - use transform/opacity, avoid layout changes
3. **Debounce window resize** - already handled in LayoutProvider
4. **Memoize components** - wrap components in React.memo if needed

## Future Extension Guidelines

When adding new layers:

1. **Update Z_INDEX in design-system.ts** - add new constant with appropriate value
2. **Document in this file** - add to z-index hierarchy table
3. **Update Portal if needed** - create new portal type for new layer
4. **Follow existing patterns** - maintain consistency with current system
