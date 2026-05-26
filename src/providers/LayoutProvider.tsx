import {
  createContext,
  useContext,
  useEffect,
  type ReactNode,
} from 'react'
import {
  useLayoutStore,
  selectSidebarOpen,
  selectSidebarCollapsed,
  selectMobileMenuOpen,
  selectIsMobile,
  selectIsTablet,
  selectIsDesktop,
  selectSidebarWidth,
} from '@/store/useLayoutStore'

export interface LayoutContextValue {
  // Sidebar state
  sidebarOpen: boolean
  sidebarCollapsed: boolean
  sidebarWidth: number
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  toggleSidebarCollapsed: () => void

  // Mobile menu state
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  toggleMobileMenu: () => void

  // Responsive state
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
}

const LayoutContext = createContext<LayoutContextValue | undefined>(undefined)

export function useLayout() {
  const context = useContext(LayoutContext)
  if (!context) {
    throw new Error('useLayout must be used within LayoutProvider')
  }
  return context
}

/**
 * Responsive layout hook - automatically updates on window resize
 */
export function useResponsiveLayout() {
  const { isMobile, isTablet, isDesktop, updateResponsiveState } = useLayoutStore()

  useEffect(() => {
    // Initial update
    updateResponsiveState()

    // Update on window resize
    const handleResize = () => updateResponsiveState()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [updateResponsiveState])

  return { isMobile, isTablet, isDesktop }
}

interface LayoutProviderProps {
  children: ReactNode
}

export function LayoutProvider({ children }: LayoutProviderProps) {
  // Use selectors for better performance
  const sidebarOpen = useLayoutStore(selectSidebarOpen)
  const sidebarCollapsed = useLayoutStore(selectSidebarCollapsed)
  const mobileMenuOpen = useLayoutStore(selectMobileMenuOpen)
  const isMobile = useLayoutStore(selectIsMobile)
  const isTablet = useLayoutStore(selectIsTablet)
  const isDesktop = useLayoutStore(selectIsDesktop)
  const sidebarWidth = useLayoutStore(selectSidebarWidth)

  // Get actions
  const actions = useLayoutStore((state) => ({
    setSidebarOpen: state.setSidebarOpen,
    toggleSidebar: state.toggleSidebar,
    setSidebarCollapsed: state.setSidebarCollapsed,
    toggleSidebarCollapsed: state.toggleSidebarCollapsed,
    setMobileMenuOpen: state.setMobileMenuOpen,
    toggleMobileMenu: state.toggleMobileMenu,
    updateResponsiveState: state.updateResponsiveState,
  }))

  // Initialize responsive state on mount
  useEffect(() => {
    actions.updateResponsiveState()
  }, [actions.updateResponsiveState])

  // Handle window resize
  useEffect(() => {
    const handleResize = () => actions.updateResponsiveState()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [actions.updateResponsiveState])

  const value: LayoutContextValue = {
    sidebarOpen,
    sidebarCollapsed,
    sidebarWidth,
    setSidebarOpen: actions.setSidebarOpen,
    toggleSidebar: actions.toggleSidebar,
    setSidebarCollapsed: actions.setSidebarCollapsed,
    toggleSidebarCollapsed: actions.toggleSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen: actions.setMobileMenuOpen,
    toggleMobileMenu: actions.toggleMobileMenu,
    isMobile,
    isTablet,
    isDesktop,
  }

  return (
    <LayoutContext.Provider value={value}>
      {children}
    </LayoutContext.Provider>
  )
}
