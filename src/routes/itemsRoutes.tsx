import { lazy, type ReactNode } from 'react'
import { type RouteObject } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'

// Lazy imports
const LostItemsPage = lazy(() => import('@/pages/(app)/items/lost/LostItemsPage'))
const FoundItemsPage = lazy(() => import('@/pages/(app)/items/found/FoundItemsPage'))

/**
 * Items 相关路由配置
 * 统一管理失物招领相关路由
 */

export interface ItemsRouteConfig {
  path: string
  element: ReactNode
  protected?: boolean
  label?: string
  description?: string
}

export const itemsRoutes: ItemsRouteConfig[] = [
  {
    path: '/items/lost',
    element: <LostItemsPage />,
    protected: false,
    label: '寻物启事',
    description: '查看和发布寻物启事',
  },
  {
    path: '/items/found',
    element: <FoundItemsPage />,
    protected: false,
    label: '失物招领',
    description: '查看和发布失物招领',
  },
]

/**
 * Items 路由树配置
 * 用于 React Router v6 的配置
 */
export const itemsRouteTree: RouteObject[] = itemsRoutes.map((route) => ({
  path: route.path,
  element: route.protected ? (
    <ProtectedRoute>{route.element}</ProtectedRoute>
  ) : (
    route.element
  ),
}))

/**
 * Items 导航菜单配置
 * 用于 Navbar/Sidebar 的菜单生成
 */
export const itemsNavItems = [
  {
    label: '失物招领',
    children: [
      {
        label: '寻物启事',
        path: '/items/lost',
        icon: 'search',
      },
      {
        label: '失物招领',
        path: '/items/found',
        icon: 'hand',
      },
    ],
  },
]

export default itemsRoutes
