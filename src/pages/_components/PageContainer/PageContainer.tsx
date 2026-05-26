import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface PageContainerProps {
  children: ReactNode
  className?: string
  withPadding?: boolean
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
}

const maxWidthClasses = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-screen-xl',
  '2xl': 'max-w-screen-2xl',
  full: 'max-w-full',
}

export function PageContainer({
  children,
  className,
  withPadding = true,
  maxWidth = 'full',
}: PageContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'w-full',
        withPadding && 'p-4 md:p-6 lg:p-8',
        maxWidthClasses[maxWidth],
        'mx-auto',
        className
      )}
    >
      {children}
    </motion.div>
  )
}

// ============================================
// SECTION CONTAINER
// ============================================

export interface SectionProps {
  children: ReactNode
  title?: string
  description?: string
  headerAction?: ReactNode
  className?: string
  noPadding?: boolean
}

export function Section({
  children,
  title,
  description,
  headerAction,
  className,
  noPadding = false,
}: SectionProps) {
  return (
    <section className={cn('mb-8 last:mb-0', className)}>
      {(title || description || headerAction) && (
        <div className="flex items-start justify-between mb-4 gap-4">
          <div className="flex-1 min-w-0">
            {title && (
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {description}
              </p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      <div className={cn(!noPadding && 'p-4 md:p-6')}>{children}</div>
    </section>
  )
}

// ============================================
// CARD CONTAINER
// ============================================

export interface CardProps {
  children: ReactNode
  className?: string
  variant?: 'elevated' | 'outlined' | 'ghost'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

const variantClasses = {
  elevated: 'bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700',
  outlined: 'bg-transparent border border-gray-200 dark:border-gray-700',
  ghost: 'bg-transparent',
}

export function Card({
  children,
  className,
  variant = 'elevated',
  padding = 'md',
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg',
        variantClasses[variant],
        paddingClasses[padding],
        className
      )}
    >
      {children}
    </div>
  )
}

// ============================================
// FLEX CONTAINERS
// ============================================

export interface FlexProps {
  children: ReactNode
  className?: string
  direction?: 'row' | 'col'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around'
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline'
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  wrap?: boolean
}

const flexJustifyClasses = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
}

const flexAlignClasses = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
}

const flexGapClasses = {
  none: '',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
}

export function Flex({
  children,
  className,
  direction = 'row',
  justify = 'start',
  align = 'start',
  gap = 'none',
  wrap = false,
}: FlexProps) {
  return (
    <div
      className={cn(
        'flex',
        direction === 'col' ? 'flex-col' : 'flex-row',
        flexJustifyClasses[justify],
        flexAlignClasses[align],
        flexGapClasses[gap],
        wrap && 'flex-wrap',
        className
      )}
    >
      {children}
    </div>
  )
}

// ============================================
// STACK (Vertical Flex)
// ============================================

export interface StackProps extends Omit<FlexProps, 'direction'> {}

export function Stack({
  children,
  className,
  justify = 'start',
  align = 'start',
  gap = 'md',
  wrap = false,
}: StackProps) {
  return (
    <Flex
      direction="col"
      justify={justify}
      align={align}
      gap={gap}
      wrap={wrap}
      className={className}
    >
      {children}
    </Flex>
  )
}

// ============================================
// INLINE (Horizontal Flex)
// ============================================

export interface InlineProps extends Omit<FlexProps, 'direction'> {}

export function Inline({
  children,
  className,
  justify = 'start',
  align = 'center',
  gap = 'md',
  wrap = true,
}: InlineProps) {
  return (
    <Flex
      direction="row"
      justify={justify}
      align={align}
      gap={gap}
      wrap={wrap}
      className={className}
    >
      {children}
    </Flex>
  )
}
