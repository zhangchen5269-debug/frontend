import { type ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import {
  LAYOUT,
  ANIMATION,
  prefersReducedMotion,
} from '@/lib/design-system'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { useLayout } from '@/providers/LayoutProvider'

interface AppLayoutProps {
  children?: ReactNode
  showNavbar?: boolean
  showSidebar?: boolean
}

export function AppLayout({
  children,
  showNavbar = true,
  showSidebar = true,
}: AppLayoutProps) {
  const { sidebarCollapsed, isMobile } = useLayout()
  const shouldAnimate = !prefersReducedMotion()
  const transitionDuration = shouldAnimate ? ANIMATION.NORMAL : 0

  // Calculate sidebar width based on state
  const sidebarWidth = isMobile
    ? 0
    : sidebarCollapsed
      ? LAYOUT.SIDEBAR_WIDTH_COLLAPSED
      : LAYOUT.SIDEBAR_WIDTH

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navbar - always on top */}
      {showNavbar && <Navbar />}

      <div className="flex pt-16">
        {/* Sidebar - below navbar but above content */}
        {showSidebar && <Sidebar />}

        {/* Main content */}
        <motion.main
          initial={false}
          animate={{
            marginLeft: showSidebar ? sidebarWidth : 0,
          }}
          transition={{
            duration: transitionDuration / 1000,
            ease: ANIMATION.EASING,
          }}
          className={cn(
            'flex-1 min-h-[calc(100vh-4rem)]',
            'bg-gray-50 dark:bg-gray-900',
            'transition-all'
          )}
          style={{
            transitionDuration: `${transitionDuration}ms`,
          }}
        >
          <div className="p-4 md:p-6 lg:p-8">
            {children || <Outlet />}
          </div>
        </motion.main>
      </div>
    </div>
  )
}

// Main layout - for authenticated pages
export function MainLayout({ children }: { children?: ReactNode }) {
  return (
    <AppLayout showNavbar={true} showSidebar={true}>
      {children}
    </AppLayout>
  )
}

// Auth layout - for login/signup pages
export function AuthLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="flex items-center justify-center p-4 min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {children || <Outlet />}
        </motion.div>
      </div>
    </div>
  )
}

// Empty layout - for pages that need full control
export function EmptyLayout({ children }: { children?: ReactNode }) {
  return <>{children || <Outlet />}</>
}
