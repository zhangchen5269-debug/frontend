# Production React App Architecture

## 1. Complete Directory Structure

```
src/
├── api/                      # API layer
│   ├── axios.ts             # Axios client configuration
│   └── services/            # API service modules
│       └── authService.ts
├── components/              # Reusable components
│   ├── layout/             # Layout components
│   │   ├── Header.tsx
│   │   └── Sidebar.tsx
│   └── ui/                 # UI primitives (Button, Input, etc.)
├── hooks/                  # Custom hooks
├── layouts/                # Page layouts
│   ├── MainLayout.tsx
│   └── AuthLayout.tsx
├── pages/                  # Page components
├── providers/              # React providers
│   └── ThemeProvider.tsx
├── routes/                 # Routing configuration
│   ├── AuthRoute.tsx
│   ├── ProtectedRoute.tsx
│   └── index.tsx
├── store/                  # Zustand state management
│   ├── useAppStore.ts
│   └── useAuthStore.ts
├── styles/                 # Global styles
│   └── index.css
├── types/                  # TypeScript types
├── lib/                    # Utility functions
├── App.tsx                 # Root component
└── main.tsx                # Entry point
```

## 2. Each Directory's Responsibility

- **api/**: API client configuration and service modules
- **components/**: Reusable UI components
- **hooks/**: Custom React hooks
- **layouts/**: Page layout wrappers
- **pages/**: Route-level page components
- **providers/**: React context providers
- **routes/**: Routing configuration and route guards
- **store/**: Zustand state management
- **styles/**: Global styles and Tailwind setup
- **types/**: Shared TypeScript type definitions
- **lib/**: Utility functions

## 3. State Management

Using **Zustand** with:
- `useAuthStore`: Authentication state and user info (persisted)
- `useAppStore`: Global app state (sidebar, notifications)

## 4. Routing

- **React Router v6** with:
  - Lazy loading with Suspense
  - Protected routes (authentication check)
  - Auth routes (redirect authenticated users)
  - Layout-based routing

## 5. API Layer

- Axios-based client with interceptors
- Request/response interceptors for auth tokens
- Service-based organization

## 6. Global Layout

- `MainLayout`: With header, sidebar, and content area
- `AuthLayout`: For authentication pages
- Dark mode support via ThemeProvider

## 7. Component Design

- Atomic design principles
- Reusable UI primitives in `components/ui/`
- Composition over inheritance
- Framer Motion for animations

## 8. CSS Architecture

- TailwindCSS utility-first
- Dark mode via class strategy
- Responsive mobile-first
- Custom color palette

## 9. Performance Optimization

- Code splitting with lazy loading
- Vite build optimizations
- Manual chunking
- Source maps for debugging

## 10. Engineering

- TypeScript strict mode
- ESLint with React plugins
- Prettier (recommended)
- Path alias `@/*` for cleaner imports
