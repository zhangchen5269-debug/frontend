import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Utility for tailwind class merging
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * ============================================
 * Z-INDEX MANAGEMENT SYSTEM
 * ============================================
 * 
 * A centralized z-index management to prevent stacking context issues.
 * 
 * Rules:
 * 1. Never use magic numbers in components
 * 2. Always use these constants
 * 3. Higher numbers = more visible
 * 4. Keep numbers spaced to allow future additions
 * 
 * Stacking Order (from lowest to highest):
 * - Background / Page Content
 * - Sidebar
 * - Navbar
 * - Dropdowns / Popovers
 * - Modals
 * - Toasts / Notifications
 */

export const Z_INDEX = {
  /**
   * Base content layer - normal page content
   */
  CONTENT: 0,

  /**
   * Sidebar layer - should be below navbar
   */
  SIDEBAR: 10,

  /**
   * Navbar layer - primary navigation, should be above most content
   */
  NAVBAR: 40,

  /**
   * Dropdown layer - for menus, selects, popovers
   */
  DROPDOWN: 50,

  /**
   * Modal layer - modals and dialogs
   */
  MODAL: 100,

  /**
   * Toast layer - notifications and toasts, highest interactive layer
   */
  TOAST: 150,

  /**
   * Loading overlay layer
   */
  LOADING: 200,
} as const

/**
 * ============================================
 * LAYOUT CONSTANTS
 * ============================================
 */

export const LAYOUT = {
  /**
   * Height of the navbar in pixels
   */
  NAVBAR_HEIGHT: 64,

  /**
   * Width of the sidebar in pixels
   */
  SIDEBAR_WIDTH: 256,

  /**
   * Width of the sidebar when collapsed in pixels
   */
  SIDEBAR_WIDTH_COLLAPSED: 64,

  /**
   * Breakpoint for mobile devices
   */
  BREAKPOINT_MOBILE: 768,

  /**
   * Breakpoint for tablet devices
   */
  BREAKPOINT_TABLET: 1024,

  /**
   * Breakpoint for desktop devices
   */
  BREAKPOINT_DESKTOP: 1280,
} as const

/**
 * ============================================
 * ANIMATION CONSTANTS
 * ============================================
 */

export const ANIMATION = {
  /**
   * Duration for fast animations (ms)
   */
  FAST: 150,

  /**
   * Duration for normal animations (ms)
   */
  NORMAL: 300,

  /**
   * Duration for slow animations (ms)
   */
  SLOW: 500,

  /**
   * Easing function for transitions
   */
  EASING: 'easeInOut',

  /**
   * Easing function for elastic animations
   */
  EASING_ELASTIC: [0.175, 0.885, 0.32, 1.275],
} as const

/**
 * ============================================
 * REDUCED MOTION UTILITIES
 * ============================================
 */

/**
 * Check if reduced motion is preferred
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Get animation props with reduced motion support
 */
export function getAnimationProps(
  duration: number = ANIMATION.NORMAL,
  shouldAnimate: boolean = true
) {
  const reduceMotion = prefersReducedMotion() || !shouldAnimate
  
  return {
    transition: {
      duration: reduceMotion ? 0 : duration / 1000,
      ease: ANIMATION.EASING,
    },
  }
}

/**
 * ============================================
 * TAILWIND CLASS CONSTANTS
 * ============================================
 */

export const TW_CLASSES = {
  /**
   * Navbar classes
   */
  navbar: {
    base: 'fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800',
    zIndex: `z-[${Z_INDEX.NAVBAR}]`,
  },

  /**
   * Sidebar classes
   */
  sidebar: {
    base: 'fixed top-16 left-0 h-[calc(100vh-4rem)] bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800',
    zIndex: `z-[${Z_INDEX.SIDEBAR}]`,
  },

  /**
   * Modal classes
   */
  modal: {
    backdrop: 'fixed inset-0 bg-black/50',
    content: 'fixed inset-0 flex items-center justify-center p-4',
    zIndex: `z-[${Z_INDEX.MODAL}]`,
  },

  /**
   * Toast classes
   */
  toast: {
    container: 'fixed top-4 right-4 flex flex-col gap-2',
    zIndex: `z-[${Z_INDEX.TOAST}]`,
  },
} as const
