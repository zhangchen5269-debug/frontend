import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { LAYOUT } from '@/lib/design-system'

/**
 * ============================================
 * LAYOUT STORE
 * ============================================
 * 
 * Manages all layout-related state.
 * 
 * Rules:
 * 1. No business logic here - only UI state
 * 2. Keep state minimal and focused
 * 3. Persist only what's necessary
 */

export interface LayoutState {
  /**
   * Sidebar open state for mobile
   */
  sidebarOpen: boolean

  /**
   * Sidebar collapsed state for desktop
   */
  sidebarCollapsed: boolean

  /**
   * Mobile menu open state
   */
  mobileMenuOpen: boolean

  /**
   * Whether we're on a mobile device
   * (Computed based on window size)
   */
  isMobile: boolean

  /**
   * Whether we're on a tablet device
   */
  isTablet: boolean

  /**
   * Whether we're on a desktop device
   */
  isDesktop: boolean
}

export interface LayoutActions {
  /**
   * Set sidebar open state
   */
  setSidebarOpen: (open: boolean) => void

  /**
   * Toggle sidebar open state
   */
  toggleSidebar: () => void

  /**
   * Set sidebar collapsed state
   */
  setSidebarCollapsed: (collapsed: boolean) => void

  /**
   * Toggle sidebar collapsed state
   */
  toggleSidebarCollapsed: () => void

  /**
   * Set mobile menu open state
   */
  setMobileMenuOpen: (open: boolean) => void

  /**
   * Toggle mobile menu open state
   */
  toggleMobileMenu: () => void

  /**
   * Update responsive state based on window size
   */
  updateResponsiveState: () => void

  /**
   * Reset layout to initial state
   */
  resetLayout: () => void
}

const initialState: Omit<LayoutState, 'isMobile' | 'isTablet' | 'isDesktop'> = {
  sidebarOpen: false, // Start closed on mobile
  sidebarCollapsed: false,
  mobileMenuOpen: false,
}

export const useLayoutStore = create<LayoutState & LayoutActions>()(
  persist(
    (set, get) => {
      // Helper to check responsive state
      const getResponsiveState = () => {
        if (typeof window === 'undefined') {
          return { isMobile: false, isTablet: false, isDesktop: true }
        }

        const width = window.innerWidth
        return {
          isMobile: width < LAYOUT.BREAKPOINT_MOBILE,
          isTablet: width >= LAYOUT.BREAKPOINT_MOBILE && width < LAYOUT.BREAKPOINT_TABLET,
          isDesktop: width >= LAYOUT.BREAKPOINT_TABLET,
        }
      }

      return {
        ...initialState,
        ...getResponsiveState(),

        setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

        toggleSidebar: () =>
          set((state) => ({ sidebarOpen: !state.sidebarOpen })),

        setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),

        toggleSidebarCollapsed: () =>
          set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

        setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),

        toggleMobileMenu: () =>
          set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

        updateResponsiveState: () => {
          const responsive = getResponsiveState()
          
          // Auto-close sidebar on mobile
          if (responsive.isMobile && get().sidebarOpen) {
            set({ ...responsive, sidebarOpen: false })
          } else {
            set(responsive)
          }
        },

        resetLayout: () => set(initialState),
      }
    },
    {
      name: 'layout-storage',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed, // Only persist sidebar collapsed state
      }),
      version: 1,
    }
  )
)

/**
 * Selectors for performance optimization
 */
export const selectSidebarOpen = (state: LayoutState) => state.sidebarOpen
export const selectSidebarCollapsed = (state: LayoutState) => state.sidebarCollapsed
export const selectMobileMenuOpen = (state: LayoutState) => state.mobileMenuOpen
export const selectIsMobile = (state: LayoutState) => state.isMobile
export const selectIsTablet = (state: LayoutState) => state.isTablet
export const selectIsDesktop = (state: LayoutState) => state.isDesktop

/**
 * Derived state selectors
 */
export const selectSidebarWidth = (state: LayoutState) =>
  state.sidebarCollapsed ? LAYOUT.SIDEBAR_WIDTH_COLLAPSED : LAYOUT.SIDEBAR_WIDTH
