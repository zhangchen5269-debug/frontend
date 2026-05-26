import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ============================================
// ACTION BAR
// ============================================

export interface ActionBarProps {
  left?: ReactNode
  right?: ReactNode
  className?: string
}

export function ActionBar({ left, right, className }: ActionBarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'flex items-center justify-between gap-4 py-3',
        className
      )}
    >
      {/* Left Actions */}
      <div className="flex items-center gap-3">{left}</div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">{right}</div>
    </motion.div>
  )
}

// ============================================
// BULK ACTION BAR
// ============================================

export interface BulkActionBarProps {
  selectedCount: number
  onClearSelection: () => void
  actions: Array<{
    label: string
    onClick: () => void
    variant?: 'primary' | 'secondary' | 'destructive'
    icon?: ReactNode
  }>
  className?: string
}

export function BulkActionBar({
  selectedCount,
  onClearSelection,
  actions,
  className,
}: BulkActionBarProps) {
  if (selectedCount === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'flex items-center justify-between gap-4 p-3 rounded-lg',
        'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800',
        className
      )}
    >
      {/* Selection Info */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
          已选择 {selectedCount} 项
        </span>
        <button
          onClick={onClearSelection}
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
        >
          取消选择
        </button>
      </div>

      {/* Bulk Actions */}
      <div className="flex items-center gap-2">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
              action.variant === 'destructive'
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700'
            )}
          >
            {action.icon && <span className="shrink-0">{action.icon}</span>}
            {action.label}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

// ============================================
// SELECT ALL BAR
// ============================================

export interface SelectAllBarProps {
  totalCount: number
  selectedCount: number
  onSelectAll: () => void
  onClearSelection: () => void
  className?: string
}

export function SelectAllBar({
  totalCount,
  selectedCount,
  onSelectAll,
  onClearSelection,
  className,
}: SelectAllBarProps) {
  const allSelected = selectedCount === totalCount && totalCount > 0
  const someSelected = selectedCount > 0 && selectedCount < totalCount

  return (
    <div
      className={cn(
        'flex items-center gap-3 py-2 px-3 rounded-lg border border-gray-200 dark:border-gray-700',
        'bg-gray-50 dark:bg-gray-800/50',
        className
      )}
    >
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={allSelected}
        ref={(el) => {
          if (el) el.indeterminate = someSelected
        }}
        onChange={allSelected || someSelected ? onClearSelection : onSelectAll}
        className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
      />

      {/* Info */}
      <span className="flex-1 text-sm text-gray-600 dark:text-gray-400">
        {selectedCount > 0 ? (
          <>
            已选择 <strong>{selectedCount}</strong> / {totalCount} 项
          </>
        ) : (
          <>全选 ({totalCount} 项)</>
        )}
      </span>

      {/* Clear Selection */}
      {(allSelected || someSelected) && (
        <button
          onClick={onClearSelection}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        >
          取消选择
        </button>
      )}
    </div>
  )
}
