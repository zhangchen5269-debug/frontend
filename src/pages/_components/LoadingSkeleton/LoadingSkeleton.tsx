import { forwardRef, type HTMLAttributes } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ANIMATION_DURATIONS } from '@/pages/_components/types'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded'
  width?: string | number
  height?: string | number
  animation?: 'pulse' | 'wave' | 'none'
}

const variantClasses = {
  text: 'rounded',
  circular: 'rounded-full',
  rectangular: 'rounded-none',
  rounded: 'rounded-lg',
}

const defaultHeights = {
  text: 'h-4',
  circular: 'h-12 w-12',
  rectangular: 'h-32',
  rounded: 'h-32',
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      className,
      variant = 'rounded',
      width,
      height,
      animation = 'wave',
      style,
      ...props
    },
    ref
  ) => {
    const baseClasses = cn(
      'bg-gray-200 dark:bg-gray-700',
      variantClasses[variant],
      variant !== 'circular' && variant !== 'text' ? defaultHeights[variant] : '',
      animation === 'pulse' && 'animate-pulse',
      className
    )

    const defaultStyle = {
      width: width || (variant === 'circular' ? height : '100%'),
      height: height || (variant !== 'circular' ? defaultHeights[variant].replace('h-', '') : '100%'),
      ...style,
    }

    if (animation === 'wave') {
      return (
        <motion.div
          ref={ref}
          className={baseClasses}
          style={defaultStyle}
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          {...props}
        />
      )
    }

    if (animation === 'none') {
      return (
        <div ref={ref} className={baseClasses} style={defaultStyle} {...props} />
      )
    }

    return (
      <div ref={ref} className={baseClasses} style={defaultStyle} {...props} />
    )
  }
)

Skeleton.displayName = 'Skeleton'

// ============================================
// SKELETON LIST ITEM
// ============================================

export interface SkeletonListItemProps {
  showAvatar?: boolean
  showMeta?: boolean
  lines?: number
  className?: string
}

export function SkeletonListItem({
  showAvatar = true,
  showMeta = true,
  lines = 2,
  className,
}: SkeletonListItemProps) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      {showAvatar && <Skeleton variant="circular" width={40} height={40} />}
      
      <div className="flex-1 space-y-2">
        {showMeta && (
          <div className="flex items-center gap-2">
            <Skeleton variant="text" width="30%" height={16} />
            <Skeleton variant="text" width="20%" height={12} />
          </div>
        )}
        
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton
            key={i}
            variant="text"
            width={i === lines - 1 ? '60%' : '100%'}
            height={14}
          />
        ))}
      </div>
    </div>
  )
}

// ============================================
// SKELETON CARD
// ============================================

export interface SkeletonCardProps {
  showImage?: boolean
  showHeader?: boolean
  lines?: number
  className?: string
}

export function SkeletonCard({
  showImage = true,
  showHeader = true,
  lines = 3,
  className,
}: SkeletonCardProps) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4',
        'space-y-3',
        className
      )}
    >
      {showImage && <Skeleton variant="rectangular" height={160} className="rounded-lg" />}
      
      {showHeader && (
        <>
          <Skeleton variant="text" width="70%" height={20} />
          <Skeleton variant="text" width="40%" height={14} />
        </>
      )}
      
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton
            key={i}
            variant="text"
            width={i === lines - 1 ? '75%' : '100%'}
            height={14}
          />
        ))}
      </div>
    </div>
  )
}

// ============================================
// SKELETON TABLE
// ============================================

export interface SkeletonTableProps {
  rows?: number
  columns?: number
  showHeader?: boolean
  className?: string
}

export function SkeletonTable({
  rows = 5,
  columns = 4,
  showHeader = true,
  className,
}: SkeletonTableProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {showHeader && (
        <div className="flex gap-4 pb-2 border-b border-gray-200 dark:border-gray-700">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton
              key={i}
              variant="text"
              width={`${100 / columns}%`}
              height={16}
            />
          ))}
        </div>
      )}
      
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-4 py-3">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              variant="text"
              width={`${100 / columns}%`}
              height={14}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

// ============================================
// SKELETON FORM
// ============================================

export interface SkeletonFormProps {
  fields?: number
  showLabels?: boolean
  showDescriptions?: boolean
  className?: string
}

export function SkeletonForm({
  fields = 4,
  showLabels = true,
  showDescriptions = true,
  className,
}: SkeletonFormProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          {showLabels && <Skeleton variant="text" width="25%" height={14} />}
          {showDescriptions && (
            <Skeleton variant="text" width="40%" height={12} />
          )}
          <Skeleton variant="rounded" height={40} />
        </div>
      ))}
    </div>
  )
}

// ============================================
// PAGE SKELETON
// ============================================

export interface PageSkeletonProps {
  showHeader?: boolean
  headerTitle?: boolean
  headerDescription?: boolean
  tabs?: boolean
  filterBar?: boolean
  actionBar?: boolean
  gridItems?: number
  className?: string
}

export function PageSkeleton({
  showHeader = true,
  headerTitle = true,
  headerDescription = true,
  tabs = false,
  filterBar = false,
  actionBar = false,
  gridItems = 6,
  className,
}: PageSkeletonProps) {
  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      {showHeader && (
        <div className="space-y-2">
          {headerTitle && <Skeleton variant="text" width="40%" height={32} />}
          {headerDescription && <Skeleton variant="text" width="60%" height={16} />}
        </div>
      )}

      {/* Tabs */}
      {tabs && (
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" width={100} height={36} />
          ))}
        </div>
      )}

      {/* Filter Bar */}
      {filterBar && (
        <SkeletonForm fields={3} showLabels={false} />
      )}

      {/* Action Bar */}
      {actionBar && (
        <div className="flex justify-between items-center">
          <Skeleton variant="text" width="20%" height={20} />
          <div className="flex gap-2">
            <Skeleton variant="rounded" width={100} height={36} />
            <Skeleton variant="rounded" width={80} height={36} />
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: gridItems }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  )
}
