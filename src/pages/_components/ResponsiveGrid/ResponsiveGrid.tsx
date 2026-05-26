import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ============================================
// RESPONSIVE GRID
// ============================================

export interface ResponsiveGridProps {
  children: ReactNode
  cols?: {
    mobile?: 1 | 2 | 3 | 4 | 6 | 12
    tablet?: 1 | 2 | 3 | 4 | 6 | 12
    desktop?: 1 | 2 | 3 | 4 | 6 | 12
  }
  gap?: {
    mobile?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    tablet?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    desktop?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  }
  className?: string
}

const gapClasses = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
}

export function ResponsiveGrid({
  children,
  cols = { mobile: 1, tablet: 2, desktop: 4 },
  gap = { mobile: 'md', tablet: 'md', desktop: 'md' },
  className,
}: ResponsiveGridProps) {
  const gridColsClasses = [
    cols.mobile && `grid-cols-${cols.mobile}`,
    cols.tablet && `md:grid-cols-${cols.tablet}`,
    cols.desktop && `lg:grid-cols-${cols.desktop}`,
  ]
    .filter(Boolean)
    .join(' ')

  const gapClassesCombined = [
    gapClasses[gap.mobile || 'md'],
    gap.tablet && `md:${gapClasses[gap.tablet]}`,
    gap.desktop && `lg:${gapClasses[gap.desktop]}`,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={cn('grid', gridColsClasses, gapClassesCombined, className)}>
      {children}
    </div>
  )
}

// ============================================
// AUTO FIT GRID
// ============================================

export interface AutoFitGridProps {
  children: ReactNode
  minItemWidth?: string
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

export function AutoFitGrid({
  children,
  minItemWidth = '280px',
  gap = 'md',
  className,
}: AutoFitGridProps) {
  return (
    <div
      className={cn(
        'grid gap-4',
        'grid-cols-[repeat(auto-fit,minmax(${minItemWidth},1fr))]',
        className
      )}
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(${minItemWidth}, 1fr))`,
      }}
    >
      {children}
    </div>
  )
}

// ============================================
// EQUAL HEIGHT GRID
// ============================================

export interface EqualHeightGridProps extends ResponsiveGridProps {
  minItemHeight?: string
}

export function EqualHeightGrid({
  children,
  cols,
  gap,
  minItemHeight = '200px',
  className,
}: EqualHeightGridProps) {
  return (
    <ResponsiveGrid cols={cols} gap={gap} className={className}>
      {Array.isArray(children)
        ? children.map((child, index) => (
            <div
              key={index}
              className="flex flex-col"
              style={{ minHeight: minItemHeight }}
            >
              {child}
            </div>
          ))
        : children}
    </ResponsiveGrid>
  )
}

// ============================================
// MASONRY GRID
// ============================================

export interface MasonryGridProps {
  children: ReactNode
  columns?: {
    mobile?: 1 | 2 | 3
    tablet?: 2 | 3 | 4
    desktop?: 3 | 4 | 5 | 6
  }
  gap?: 'sm' | 'md' | 'lg'
  className?: string
}

export function MasonryGrid({
  children,
  columns = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 'md',
  className,
}: MasonryGridProps) {
  const columnClasses = [
    columns.mobile && `columns-${columns.mobile}`,
    columns.tablet && `md:columns-${columns.tablet}`,
    columns.desktop && `lg:columns-${columns.desktop}`,
  ]
    .filter(Boolean)
    .join(' ')

  const gapClass = gap === 'sm' ? 'space-y-2' : gap === 'lg' ? 'space-y-6' : 'space-y-4'

  return (
    <div className={cn(columnClasses, gapClass, className)}>
      {Array.isArray(children)
        ? children.map((child, index) => (
            <div key={index} className="break-inside-avoid mb-4">
              {child}
            </div>
          ))
        : children}
    </div>
  )
}

// ============================================
// LIST VIEW
// ============================================

export interface ListViewProps {
  children: ReactNode
  className?: string
}

export function ListView({ children, className }: ListViewProps) {
  return (
    <div className={cn('flex flex-col divide-y divide-gray-200 dark:divide-gray-700', className)}>
      {children}
    </div>
  )
}

export interface ListItemProps {
  children: ReactNode
  actions?: ReactNode
  onClick?: () => void
  className?: string
}

export function ListItem({
  children,
  actions,
  onClick,
  className,
}: ListItemProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-4 p-4',
        onClick && 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors',
        className
      )}
      onClick={onClick}
    >
      <div className="flex-1 min-w-0">{children}</div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  )
}

// ============================================
// TABLE VIEW
// ============================================

export interface TableViewProps {
  children: ReactNode
  className?: string
}

export function TableView({ children, className }: TableViewProps) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full">{children}</table>
    </div>
  )
}

export interface TableHeadProps {
  children: ReactNode
  className?: string
}

export function TableHead({ children, className }: TableHeadProps) {
  return (
    <thead
      className={cn(
        'border-b border-gray-200 dark:border-gray-700',
        className
      )}
    >
      {children}
    </thead>
  )
}

export interface TableRowProps {
  children: ReactNode
  onClick?: () => void
  selected?: boolean
  className?: string
}

export function TableRow({
  children,
  onClick,
  selected = false,
  className,
}: TableRowProps) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'border-b border-gray-100 dark:border-gray-800',
        onClick && 'cursor-pointer',
        selected && 'bg-blue-50 dark:bg-blue-900/20',
        !selected && 'hover:bg-gray-50 dark:hover:bg-gray-800/50',
        className
      )}
    >
      {children}
    </tr>
  )
}

export interface TableCellProps {
  children: ReactNode
  className?: string
}

export function TableCell({ children, className }: TableCellProps) {
  return (
    <td className={cn('px-4 py-3 text-sm text-gray-900 dark:text-gray-100', className)}>
      {children}
    </td>
  )
}
