import { useState, useMemo, type ReactNode } from 'react'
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
import { useTheme } from '@/providers/ThemeProvider'
import { useAuthStore } from '@/auth/store/authStore'
import {
  Menu,
  X,
  Sun,
  Moon,
  Monitor,
  LogOut,
  User,
  ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui'

interface NavLink {
  path: string
  label: string
  icon?: ReactNode
}

interface NavbarProps {
  logo?: ReactNode
  links?: NavLink[]
  showThemeToggle?: boolean
  showUserMenu?: boolean
  onMobileMenuToggle?: () => void
}

const defaultLinks: NavLink[] = [
  { path: '/', label: 'Home' },
  { path: '/dashboard', label: 'Dashboard' },
]

export function Navbar({
  logo,
  links = defaultLinks,
  showThemeToggle = true,
  showUserMenu = true,
  onMobileMenuToggle,
}: NavbarProps) {
  const location = useLocation()
  const { toggleSidebar, toggleMobileMenu, mobileMenuOpen, isMobile, isDesktop } =
    useLayout()
  const { resolvedTheme, setTheme } = useTheme()
  const { user, isAuthenticated, reset: logout } = useAuthStore()
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const shouldAnimate = !prefersReducedMotion()
  const transitionDuration = shouldAnimate ? ANIMATION.NORMAL : 0

  const themeIcons = {
    light: Sun,
    dark: Moon,
    system: Monitor,
  }

  const ThemeIcon = themeIcons[resolvedTheme]

  const cycleTheme = () => {
    const themeOrder = ['light', 'dark', 'system'] as const
    const currentIndex = themeOrder.indexOf(resolvedTheme)
    const nextIndex = (currentIndex + 1) % themeOrder.length
    setTheme(themeOrder[nextIndex])
  }

  const handleMobileMenuClick = () => {
    if (onMobileMenuToggle) {
      onMobileMenuToggle()
    } else {
      toggleMobileMenu()
    }
    setUserMenuOpen(false)
  }

  const handleSidebarToggle = () => {
    toggleSidebar()
    setUserMenuOpen(false)
  }

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md',
        'border-b border-gray-200 dark:border-gray-800',
        `z-[${Z_INDEX.NAVBAR}]`
      )}
    >
      <nav className="flex h-full items-center justify-between px-4 md:px-6">
        {/* Left section */}
        <div className="flex items-center gap-4">
          {/* Mobile menu button */}
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleMobileMenuClick}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          )}

          {/* Sidebar toggle for desktop */}
          {isDesktop && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSidebarToggle}
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}

          {/* Logo */}
          {logo ? (
            <Link to="/" className="flex items-center gap-2">
              {logo}
            </Link>
          ) : (
            <Link
              to="/"
              className="text-xl font-bold text-gray-900 dark:text-white"
            >
              App
            </Link>
          )}

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-1 ml-6">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  location.pathname === link.path
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          {showThemeToggle && (
            <Button
              variant="ghost"
              size="icon"
              onClick={cycleTheme}
              aria-label={`Current theme: ${resolvedTheme}. Click to change.`}
            >
              <ThemeIcon className="h-5 w-5" />
            </Button>
          )}

          {/* User menu */}
          {showUserMenu && isAuthenticated && user && (
            <div className="relative">
              <Button
                variant="ghost"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="gap-2"
              >
                <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                    {(user.name || user.username || user.email || 'U')[0].toUpperCase()}
                  </span>
                </div>
                <span className="hidden md:inline text-sm font-medium">
                  {user.name || user.username}
                </span>
                <ChevronDown className="h-4 w-4" />
              </Button>

              <AnimatePresence>
                {userMenuOpen && (
                  <>
                    {/* Backdrop for clicking outside */}
                    <div
                      className={`fixed inset-0 z-[${Z_INDEX.NAVBAR - 1}]`}
                      onClick={() => setUserMenuOpen(false)}
                    />
                    
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: transitionDuration / 1000 }}
                      className={`absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-[${Z_INDEX.DROPDOWN}]`}
                    >
                      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {user.name || user.username}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {user.email}
                        </p>
                      </div>

                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="h-4 w-4" />
                        Profile
                      </Link>

                      <button
                        onClick={() => {
                          logout()
                          setUserMenuOpen(false)
                        }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Guest login button */}
          {showUserMenu && !isAuthenticated && (
            <Button asChild>
              <Link to="/login">Login</Link>
            </Button>
          )}
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && isMobile && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: transitionDuration / 1000 }}
            className="md:hidden overflow-hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
          >
            <div className="px-4 py-3 space-y-1">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setUserMenuOpen(false)}
                  className={cn(
                    'block px-3 py-2 text-base font-medium rounded-lg transition-colors',
                    location.pathname === link.path
                      ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
