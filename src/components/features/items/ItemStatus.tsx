import { cn } from '@/lib/utils'
import type { ItemStatus } from '@/types/item'

export interface ItemStatusBadgeProps {
  status: ItemStatus
  className?: string
  size?: 'sm' | 'md'
}

const statusConfig: Record<ItemStatus, { label: string; className: string }> = {
  active: {
    label: '寻物中',
    className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  },
  in_progress: {
    label: '处理中',
    className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  },
  resolved: {
    label: '已找到',
    className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  },
  expired: {
    label: '已过期',
    className: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300',
  },
  closed: {
    label: '已关闭',
    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  },
  deleted: {
    label: '已删除',
    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  },
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
}

export function ItemStatusBadge({ status, className, size = 'md' }: ItemStatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.active

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        config.className,
        sizeClasses[size],
        className
      )}
    >
      {config.label}
    </span>
  )
}

export interface ItemTypeBadgeProps {
  type: 'lost' | 'found'
  className?: string
  size?: 'sm' | 'md'
}

const typeConfig = {
  lost: {
    label: '寻物启事',
    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  },
  found: {
    label: '失物招领',
    className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  },
}

export function ItemTypeBadge({ type, className, size = 'md' }: ItemTypeBadgeProps) {
  const config = typeConfig[type]

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-md',
        config.className,
        sizeClasses[size],
        className
      )}
    >
      {config.label}
    </span>
  )
}

export interface ItemPriorityBadgeProps {
  priority: 'low' | 'medium' | 'high' | 'urgent'
  className?: string
}

const priorityConfig = {
  low: {
    label: '低',
    className: 'text-gray-500 dark:text-gray-400',
  },
  medium: {
    label: '中',
    className: 'text-blue-500 dark:text-blue-400',
  },
  high: {
    label: '高',
    className: 'text-orange-500 dark:text-orange-400',
  },
  urgent: {
    label: '紧急',
    className: 'text-red-500 dark:text-red-400',
  },
}

export function ItemPriorityBadge({ priority, className }: ItemPriorityBadgeProps) {
  const config = priorityConfig[priority]

  return (
    <span className={cn('text-xs font-medium', config.className, className)}>
      {config.label}
    </span>
  )
}
