import { type ReactNode, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ============================================
// PAGE TABS
// ============================================

export interface Tab {
  id: string
  label: string
  icon?: ReactNode
  badge?: number | string
  disabled?: boolean
  content: ReactNode
}

export interface PageTabsProps {
  tabs: Tab[]
  defaultTab?: string
  onChange?: (tabId: string) => void
  className?: string
  variant?: 'underline' | 'pills' | 'boxed'
  fullWidth?: boolean
}

export function PageTabs({
  tabs,
  defaultTab,
  onChange,
  className,
  variant = 'underline',
  fullWidth = false,
}: PageTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id)

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
    onChange?.(tabId)
  }

  const activeContent = tabs.find((tab) => tab.id === activeTab)?.content

  const tabListClasses = {
    underline: 'border-b border-gray-200 dark:border-gray-700',
    pills: 'bg-gray-100 dark:bg-gray-800 rounded-lg p-1',
    boxed: '',
  }

  const tabButtonClasses = {
    underline: (isActive: boolean) =>
      cn(
        'relative px-4 py-2 text-sm font-medium transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
        isActive
          ? 'text-blue-600 dark:text-blue-400'
          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
      ),
    pills: (isActive: boolean) =>
      cn(
        'flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        isActive
          ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
          : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100'
      ),
    boxed: (isActive: boolean) =>
      cn(
        'px-4 py-2 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-lg transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        isActive
          ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm'
          : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100'
      ),
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Tab List */}
      <div
        role="tablist"
        className={cn(
          'flex',
          fullWidth && 'w-full',
          variant !== 'pills' && 'gap-1',
          tabListClasses[variant]
        )}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && handleTabChange(tab.id)}
            className={cn(
              tabButtonClasses[variant](activeTab === tab.id),
              fullWidth && 'flex-1 justify-center',
              tab.disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <span className="flex items-center justify-center gap-2">
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                  {tab.badge}
                </span>
              )}
            </span>
            {variant === 'underline' && activeTab === tab.id && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeContent && (
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          role="tabpanel"
        >
          {activeContent}
        </motion.div>
      )}
    </div>
  )
}

// ============================================
// VERTICAL TABS
// ============================================

export interface VerticalTabsProps {
  tabs: Omit<Tab, 'content'>[]
  activeTab: string
  onChange: (tabId: string) => void
  renderContent?: (tabId: string) => ReactNode
  className?: string
}

export function VerticalTabs({
  tabs,
  activeTab,
  onChange,
  renderContent,
  className,
}: VerticalTabsProps) {
  return (
    <div className={cn('flex gap-6', className)}>
      {/* Tab List */}
      <div
        role="tablist"
        className="shrink-0 w-48 space-y-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
              activeTab === tab.id
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50',
              tab.disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span className="flex-1 text-left">{tab.label}</span>
            {tab.badge !== undefined && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-w-0">
        {renderContent?.(activeTab)}
      </div>
    </div>
  )
}
