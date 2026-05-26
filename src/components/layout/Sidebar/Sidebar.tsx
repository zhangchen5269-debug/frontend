import { type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import {
  Z_INDEX,
  LAYOUT,
  ANIMATION,
  prefersReducedMotion,
} from '@/lib/design-system'
import { useLayout } from '@/providers/LayoutProvider'
import {
  Home,
  LayoutDashboard,
  Package,
  Users,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

interface SidebarLink {
  path: string
  label: string
  icon: ReactNode
}

interface SidebarProps {
  links?: SidebarLink[]
  onClose?: () => void
}

const defaultLinks: SidebarLink[] = [
  { path: '/', label: 'Home', icon: <Home className="h-5 w-5" /> },
  { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { path: '/items', label: 'Items', icon: <Package className="h-5 w-5" /> },
  { path: '/users', label: 'Users', icon: <Users className="h-5 w-5" /> },
  { path: '/settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
]

export function Sidebar({ links = defaultLinks, onClose }: SidebarProps) {
  const location = useLocation()
  const {
    sidebarOpen,
    sidebarCollapsed,
    toggleSidebar,
    toggleSidebarCollapsed,
    isMobile,
    isDesktop,
  } = useLayout()

  const shouldAnimate = !prefersReducedMotion()
  const transitionDuration = shouldAnimate ? ANIMATION.NORMAL : 0
  const sidebarWidth = sidebarCollapsed
    ? LAYOUT.SIDEBAR_WIDTH_COLLAPSED
    : LAYOUT.SIDEBAR_WIDTH

  const handleLinkClick = () => {
    if (isMobile && sidebarOpen) {
      toggleSidebar()
    }
    if (onClose) {
      onClose()
    }
  }

  const handleBackdropClick = () => {
    if (isMobile && sidebarOpen) {
      toggleSidebar()
    }
    if (onClose) {
      onClose()
    }
  }

  return (
    <>
      {/* Mobile overlay backdrop */}
      <AnimatePresence>
        {isMobile && sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: transitionDuration / 1000 }}
            className={`fixed inset-0 bg-black/50 z-[${Z_INDEX.SIDEBAR - 1}]`}
            onClick={handleBackdropClick}
          />
        )}
      </AnimatePresence>

      {/* Sidebar container */}
      <AnimatePresence mode="wait">
        {(!isMobile || sidebarOpen) && (
          <motion.aside
            key={`sidebar-${isMobile ? 'mobile' : 'desktop'}`}
            initial={
              isMobile
                ? { x: -sidebarWidth, opacity: 0 }
                : { width: sidebarWidth }
            }
            animate={
              isMobile
                ? { x: 0, opacity: 1 }
                : { width: sidebarWidth, opacity: 1 }
            }
            exit={
              isMobile
                ? { x: -sidebarWidth, opacity: 0 }
                : { width: sidebarWidth }
            }
            transition={{
              duration: transitionDuration / 1000,
              ease: 'easeInOut',
            }}
            className={cn(
              'fixed top-16 left-0 h-[calc(100vh-4rem)]',
              'bg-white dark:bg-gray-900',
              'border-r border-gray-200 dark:border-gray-800',
              `z-[${Z_INDEX.SIDEBAR}]`,
              'overflow-hidden flex flex-col'
            )}
            style={{
              width: sidebarWidth,
            }}
          >
            {/* Sidebar content */}
            <div className="flex-1 overflow-y-auto py-4">
              <nav className="space-y-1 px-3">
                {links.map((link) => {
                  const isActive = location.pathname === link.path
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={handleLinkClick}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                        'group',
                        isActive
                          ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                      )}
                    >
                      {/* Icon */}
                      <span
                        className={cn(
                          'flex-shrink-0',
                          isActive
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400'
                        )}
                      >
                        {link.icon}
                      </span>

                      {/* Label (only when not collapsed) */}
                      {!sidebarCollapsed && (
                        <span className="text-sm font-medium whitespace-nowrap">
                          {link.label}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </nav>
            </div>

            {/* Collapse toggle button (desktop only) */}
            {isDesktop && (
              <div className="p-3 border-t border-gray-200 dark:border-gray-800">
                <button
                  onClick={toggleSidebarCollapsed}
                  className={cn(
                    'w-full flex items-center justify-center p-2 rounded-lg',
                    'text-gray-500 dark:text-gray-400',
                    'hover:bg-gray-100 dark:hover:bg-gray-800',
                    'transition-colors'
                  )}
                  aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  {sidebarCollapsed ? (
                    <ChevronRight className="h-5 w-5" />
                  ) : (
                    <ChevronLeft className="h-5 w-5" />
                  )}
                </button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}

// Mobile sidebar wrapper for overlay behavior
export function MobileSidebar({
  links = defaultLinks,
}: {
  links?: SidebarLink[]
}) {
  const { sidebarOpen, toggleSidebar } = useLayout()

  if (!sidebarOpen) return null

  return <Sidebar links={links} onClose={toggleSidebar} />
}
