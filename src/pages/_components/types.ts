import { type HTMLAttributes, type ReactNode } from 'react'

// ============================================
// SPACING SYSTEM
// ============================================

export const SPACING = {
  xs: 0.25,  // 4px
  sm: 0.5,   // 8px
  md: 1,     // 16px
  lg: 1.5,   // 24px
  xl: 2,     // 32px
  '2xl': 3,  // 48px
  '3xl': 4,  // 64px
} as const

export const PAGE_SPACING = {
  mobile: {
    padding: 'p-4',
    gap: 'gap-4',
  },
  tablet: {
    padding: 'p-6',
    gap: 'gap-6',
  },
  desktop: {
    padding: 'p-8',
    gap: 'gap-8',
  },
} as const

// ============================================
// TYPOGRAPHY
// ============================================

export const TYPOGRAPHY = {
  sizes: {
    xs: 'text-xs',    // 12px
    sm: 'text-sm',    // 14px
    base: 'text-base', // 16px
    lg: 'text-lg',    // 18px
    xl: 'text-xl',    // 20px
    '2xl': 'text-2xl', // 24px
    '3xl': 'text-3xl', // 30px
  },
  weights: {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
  },
  lineHeights: {
    tight: 'leading-tight',
    normal: 'leading-normal',
    relaxed: 'leading-relaxed',
  },
} as const

// ============================================
// BORDERS & RADII
// ============================================

export const RADII = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
} as const

export const BORDER_WIDTH = {
  none: 'border-0',
  thin: 'border',
  medium: 'border-2',
  thick: 'border-4',
} as const

// ============================================
// SHADOWS
// ============================================

export const SHADOWS = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
  xl: 'shadow-xl',
  '2xl': 'shadow-2xl',
} as const

// ============================================
// ANIMATION
// ============================================

export const ANIMATION_DURATIONS = {
  fast: 'duration-150',
  normal: 'duration-300',
  slow: 'duration-500',
} as const

export const ANIMATION_EASINGS = {
  default: 'ease-in-out',
  linear: 'ease-linear',
  smooth: 'ease-out',
} as const

// ============================================
// GRID SYSTEM
// ============================================

export const GRID_COLUMNS = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  6: 'grid-cols-6',
  12: 'grid-cols-12',
} as const

export const GRID_BREAKPOINTS = {
  sm: 'sm:grid-cols-',
  md: 'md:grid-cols-',
  lg: 'lg:grid-cols-',
  xl: 'xl:grid-cols-',
} as const

// ============================================
// BASE INTERFACES
// ============================================

export interface BaseProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode
  className?: string
}

export interface PageSpacingProps {
  mobilePadding?: string
  tabletPadding?: string
  desktopPadding?: string
  mobileGap?: string
  tabletGap?: string
  desktopGap?: string
}

// ============================================
// COMMON COMPOSITIONS
// ============================================

export type CardVariant = 'elevated' | 'outlined' | 'ghost'
export type SkeletonVariant = 'text' | 'circular' | 'rectangular' | 'rounded'
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info'
export type TabOrientation = 'horizontal' | 'vertical'
