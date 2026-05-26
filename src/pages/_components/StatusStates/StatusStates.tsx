import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import { ANIMATION_DURATIONS } from '@/pages/_components/types'

// ============================================
// EMPTY STATE
// ============================================

export interface EmptyStateProps {
  title: string
  description?: string
  icon?: ReactNode
  action?: {
    label: string
    onClick: () => void
  }
  secondaryAction?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex flex-col items-center justify-center py-12 px-4 text-center',
        className
      )}
    >
      {/* Icon */}
      {icon && (
        <div className="mb-4 text-gray-400 dark:text-gray-500">
          {icon}
        </div>
      )}

      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">
          {description}
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        {action && (
          <Button onClick={action.onClick}>
            {action.label}
          </Button>
        )}
        {secondaryAction && (
          <Button variant="outline" onClick={secondaryAction.onClick}>
            {secondaryAction.label}
          </Button>
        )}
      </div>
    </motion.div>
  )
}

// ============================================
// ERROR STATE
// ============================================

export interface ErrorStateProps {
  title?: string
  message?: string
  error?: Error | string
  onRetry?: () => void
  showIcon?: boolean
  className?: string
}

export function ErrorState({
  title = '出错了',
  message,
  error,
  onRetry,
  showIcon = true,
  className,
}: ErrorStateProps) {
  const errorMessage = error instanceof Error ? error.message : error

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex flex-col items-center justify-center py-12 px-4 text-center',
        className
      )}
    >
      {/* Error Icon */}
      {showIcon && (
        <div className="mb-4">
          <svg
            className="w-12 h-12 text-red-500 dark:text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
      )}

      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
        {title}
      </h3>

      {/* Message */}
      {(message || errorMessage) && (
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">
          {message || errorMessage}
        </p>
      )}

      {/* Retry Button */}
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          重试
        </Button>
      )}
    </motion.div>
  )
}

// ============================================
// NO RESULTS STATE
// ============================================

export interface NoResultsProps {
  searchQuery?: string
  onClearFilters?: () => void
  className?: string
}

export function NoResults({
  searchQuery,
  onClearFilters,
  className,
}: NoResultsProps) {
  return (
    <EmptyState
      title={searchQuery ? `未找到"${searchQuery}"的结果` : '暂无数据'}
      description={
        searchQuery
          ? '尝试使用其他关键词或清除筛选条件'
          : '暂无符合条件的数据'
      }
      icon={
        <svg
          className="w-16 h-16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      }
      action={
        onClearFilters
          ? {
              label: '清除筛选',
              onClick: onClearFilters,
            }
          : undefined
      }
      className={className}
    />
  )
}

// ============================================
// UNAUTHORIZED STATE
// ============================================

export interface UnauthorizedProps {
  onLogin?: () => void
  onGoBack?: () => void
  className?: string
}

export function Unauthorized({
  onLogin,
  onGoBack,
  className,
}: UnauthorizedProps) {
  return (
    <EmptyState
      title="访问被拒绝"
      description="您没有权限访问此页面，请登录或联系管理员"
      icon={
        <svg
          className="w-16 h-16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
      }
      action={
        onLogin
          ? {
              label: '登录',
              onClick: onLogin,
            }
          : undefined
      }
      secondaryAction={
        onGoBack
          ? {
              label: '返回',
              onClick: onGoBack,
            }
          : undefined
      }
      className={className}
    />
  )
}

// ============================================
// MAINTENANCE STATE
// ============================================

export interface MaintenanceProps {
  title?: string
  message?: string
  estimatedTime?: string
  className?: string
}

export function Maintenance({
  title = '系统维护中',
  message = '我们正在对系统进行维护，请稍后再试',
  estimatedTime,
  className,
}: MaintenanceProps) {
  return (
    <EmptyState
      title={title}
      description={message}
      icon={
        <svg
          className="w-16 h-16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      }
      className={className}
    />
  )
}
