import { type ReactNode, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import { useDebounce } from '@/hooks'
import {
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

// ============================================
// SEARCH BAR
// ============================================

export interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSearch?: (value: string) => void
  placeholder?: string
  debounceMs?: number
  className?: string
  showSearchButton?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'h-8 text-sm',
  md: 'h-10 text-sm',
  lg: 'h-12 text-base',
}

export function SearchBar({
  value,
  onChange,
  onSearch,
  placeholder = '搜索...',
  debounceMs = 300,
  className,
  showSearchButton = false,
  size = 'md',
}: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value)

  const debouncedOnChange = useDebounce((val: string) => {
    onChange(val)
  }, debounceMs)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setLocalValue(newValue)
    debouncedOnChange(newValue)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch?.(localValue)
  }

  const handleClear = () => {
    setLocalValue('')
    onChange('')
  }

  return (
    <form onSubmit={handleSubmit} className={cn('relative', className)}>
      {/* Search Icon */}
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
        <Search className="h-4 w-4 text-gray-400" />
      </div>

      {/* Input */}
      <input
        type="text"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
        className={cn(
          'w-full pl-10 pr-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg',
          'text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
          'transition-colors',
          sizeClasses[size]
        )}
      />

      {/* Clear Button */}
      {localValue && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {/* Search Button */}
      {showSearchButton && (
        <Button
          type="submit"
          size="sm"
          className="absolute right-0 top-1/2 -translate-y-1/2 mr-1"
        >
          搜索
        </Button>
      )}
    </form>
  )
}

// ============================================
// FILTER BAR
// ============================================

export interface FilterItem {
  id: string
  label: string
  options: Array<{
    value: string
    label: string
    count?: number
  }>
}

export interface FilterBarProps {
  filters: FilterItem[]
  values: Record<string, string>
  onChange: (filterId: string, value: string) => void
  onClear?: () => void
  className?: string
  showClearAll?: boolean
}

export function FilterBar({
  filters,
  values,
  onChange,
  onClear,
  className,
  showClearAll = true,
}: FilterBarProps) {
  const [expandedFilter, setExpandedFilter] = useState<string | null>(null)

  const activeFiltersCount = Object.values(values).filter(Boolean).length

  const handleToggle = (filterId: string) => {
    setExpandedFilter(expandedFilter === filterId ? null : filterId)
  }

  return (
    <div className={cn('space-y-3', className)}>
      {/* Filter Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            筛选
          </span>
          {activeFiltersCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300">
              {activeFiltersCount}
            </span>
          )}
        </div>

        {showClearAll && activeFiltersCount > 0 && (
          <button
            onClick={onClear}
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            清除全部
          </button>
        )}
      </div>

      {/* Filter Items */}
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => {
          const isExpanded = expandedFilter === filter.id
          const currentValue = values[filter.id]
          const selectedOption = filter.options.find(
            (opt) => opt.value === currentValue
          )

          return (
            <div key={filter.id} className="relative">
              {/* Filter Trigger */}
              <button
                onClick={() => handleToggle(filter.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border transition-colors',
                  currentValue
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                )}
              >
                <span>{selectedOption?.label || filter.label}</span>
                {isExpanded ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>

              {/* Filter Dropdown */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className={cn(
                      'absolute top-full left-0 mt-1 z-10',
                      'bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg',
                      'min-w-[160px] py-1'
                    )}
                  >
                    {filter.options.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          onChange(filter.id, option.value)
                          setExpandedFilter(null)
                        }}
                        className={cn(
                          'w-full flex items-center justify-between px-3 py-2 text-sm text-left',
                          'hover:bg-gray-50 dark:hover:bg-gray-700',
                          currentValue === option.value &&
                            'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        )}
                      >
                        <span>{option.label}</span>
                        {option.count !== undefined && (
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {option.count}
                          </span>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================
// FILTER CHIP
// ============================================

export interface FilterChipProps {
  label: string
  value: string
  onRemove: () => void
  className?: string
}

export function FilterChip({
  label,
  value,
  onRemove,
  className,
}: FilterChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full',
        'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
        className
      )}
    >
      <span className="text-gray-500 dark:text-gray-400">{label}:</span>
      <span>{value}</span>
      <button
        onClick={onRemove}
        className="ml-0.5 hover:text-blue-900 dark:hover:text-blue-100"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  )
}

// ============================================
// ACTIVE FILTERS DISPLAY
// ============================================

export interface ActiveFiltersProps {
  filters: Array<{
    filterLabel: string
    optionLabel: string
    onRemove: () => void
  }>
  onClearAll: () => void
  className?: string
}

export function ActiveFilters({
  filters,
  onClearAll,
  className,
}: ActiveFiltersProps) {
  if (filters.length === 0) return null

  return (
    <div className={cn('flex items-center gap-2 flex-wrap', className)}>
      <span className="text-sm text-gray-500 dark:text-gray-400">已筛选:</span>
      {filters.map((filter, index) => (
        <FilterChip
          key={index}
          label={filter.filterLabel}
          value={filter.optionLabel}
          onRemove={filter.onRemove}
        />
      ))}
      <button
        onClick={onClearAll}
        className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
      >
        清除全部
      </button>
    </div>
  )
}
