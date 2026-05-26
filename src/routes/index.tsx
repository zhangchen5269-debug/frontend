import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { Routes, Route, Navigate, type RouteObject } from 'react-router-dom'
import { AppLayout, AuthLayout } from '@/layouts/AppLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { GuestRoute } from './GuestRoute'

const Home = lazy(() =&gt; import('@/pages/(app)/Home'))
const Login = lazy(() =&gt; import('@/pages/(auth)/Login'))
const Dashboard = lazy(() =&gt; import('@/pages/(app)/Dashboard'))
const NotFound = lazy(() =&gt; import('@/pages/NotFound'))

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
  </div>
)

const SuspenseWrapper = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
)

interface RouteConfig {
  path: string
  element: ReactNode
  layout?: 'app' | 'auth' | 'none'
  protected?: boolean
  permission?: string
}

const routeConfig: RouteConfig[] = [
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

export function AppRoutes() {
  const renderRoute = (route: RouteConfig) => {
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
          route.layout === 'app' ? (
            <AppLayout>{element}</AppLayout>
          ) : route.layout === 'auth' ? (
            <AuthLayout>{element}</AuthLayout>
          ) : (
            element
          )
        }
      />
    )
  }

  return (
    <SuspenseWrapper>
      <Routes>
        {routeConfig.map(renderRoute)}
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </SuspenseWrapper>
  )
}
