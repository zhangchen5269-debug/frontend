import { lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppLayout, AuthLayout } from '@/layouts/AppLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { GuestRoute } from './GuestRoute'
import { itemsRoutes } from './itemsRoutes'

// Lazy imports - 按功能模块分组
const Home = lazy(() => import('@/pages/(app)/Home'))
const Login = lazy(() => import('@/pages/(auth)/Login'))
const Dashboard = lazy(() => import('@/pages/(app)/Dashboard'))
const NotFound = lazy(() => import('@/pages/NotFound'))

// Fallback components
import { PageSkeleton } from '@/pages/_components'

/**
 * 路由级 Loading Fallback
 * 使用 PageSkeleton 作为整个路由加载时的 fallback
 */
function RouteSkeletonFallback({ layout = 'app' }: { layout?: 'app' | 'auth' | 'none' }) {
  if (layout === 'app') {
    return (
      <AppLayout>
        <PageSkeleton showHeader headerTitle headerDescription gridItems={6} />
      </AppLayout>
    )
  }

  if (layout === 'auth') {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4 max-w-md mx-auto">
          <PageSkeleton showHeader headerTitle headerDescription />
        </div>
      </AuthLayout>
    )
  }

  return <PageSkeleton />
}

/**
 * Suspense Wrapper with PageSkeleton fallback
 */
interface SuspenseWithFallbackProps {
  children: ReactNode
  layout?: 'app' | 'auth' | 'none'
}

function SuspenseWithFallback({ children, layout = 'app' }: SuspenseWithFallbackProps) {
  return (
    <Suspense fallback={<RouteSkeletonFallback layout={layout} />}>{children}</Suspense>
  )
}

/**
 * Route Configuration Interface
 */
interface RouteConfig {
  path: string
  element: ReactNode
  layout?: 'app' | 'auth' | 'none'
  protected?: boolean
  permission?: string
}

/**
 * Core Route Configurations
 */
const coreRoutes: RouteConfig[] = [
  {
    path: '/',
    element: <Home />,
    layout: 'app',
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
    layout: 'app',
    protected: true,
  },
  {
    path: '/login',
    element: <Login />,
    layout: 'auth',
  },
  {
    path: '/404',
    element: <NotFound />,
    layout: 'none',
  },
]

/**
 * Combine Core + Feature Routes
 */
const allRoutes: RouteConfig[] = [
  ...coreRoutes,
  // Items routes
  ...itemsRoutes.map((route) => ({
    path: route.path,
    element: route.element,
    layout: 'app' as const,
    protected: route.protected,
  })),
]

/**
 * Route Renderer with Layout and Protection
 */
function renderRoute(route: RouteConfig) {
  let element = route.protected ? (
    <ProtectedRoute permission={route.permission}>
      {route.element}
    </ProtectedRoute>
  ) : (
    route.element
  )

  if (route.layout === 'auth') {
    element = <GuestRoute>{element}</GuestRoute>
  }

  return (
    <Route
      key={route.path}
      path={route.path}
      element={
        <SuspenseWithFallback layout={route.layout}>
          {route.layout === 'app' ? (
            <AppLayout>{element}</AppLayout>
          ) : route.layout === 'auth' ? (
            <AuthLayout>{element}</AuthLayout>
          ) : (
            element
          )}
        </SuspenseWithFallback>
      }
    />
  )
}

/**
 * Main Routes Component
 */
export function AppRoutes() {
  return (
    <Routes>
      {allRoutes.map(renderRoute)}
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  )
}

/**
 * Browser Router Provider (Alternative for createBrowserRouter)
 * 如果需要使用 createBrowserRouter API，使用此配置
 */
export function createAppRouter() {
  const routerConfig = allRoutes.map((route) => ({
    path: route.path,
    element: (
      <SuspenseWithFallback layout={route.layout}>
        {route.protected ? (
          <ProtectedRoute permission={route.permission}>
            {route.layout === 'app' ? (
              <AppLayout>{route.element}</AppLayout>
            ) : route.layout === 'auth' ? (
              <AuthLayout>
                <GuestRoute>{route.element}</GuestRoute>
              </AuthLayout>
            ) : (
              route.element
            )}
          </ProtectedRoute>
        ) : (
          route.layout === 'app' ? (
            <AppLayout>{route.element}</AppLayout>
          ) : route.layout === 'auth' ? (
            <AuthLayout>
              <GuestRoute>{route.element}</GuestRoute>
            </AuthLayout>
          ) : (
            route.element
          )
        )}
      </SuspenseWithFallback>
    ),
  }))

  routerConfig.push({
    path: '*',
    element: <Navigate to="/404" replace />,
  })

  return createBrowserRouter(routerConfig)
}

export default AppRoutes
