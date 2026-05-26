import { memo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ItemImage } from './ItemImage'
import { ItemStatusBadge, ItemTypeBadge } from './ItemStatus'
import { ItemMeta, ItemReward, ItemTags } from './ItemMeta'
import { ItemActions, ItemQuickActions } from './ItemActions'
import type { Item } from '@/types/item'

export interface ItemCardProps {
  item: Item
  onBookmark?: () => void
  onShare?: () => void
  onClaim?: () => void
  isLoading?: boolean
  className?: string
  variant?: 'default' | 'compact' | 'featured'
  showQuickActions?: boolean
  onClick?: () => void
}

export const ItemCard = memo(function ItemCard({
  item,
  onBookmark,
  onShare,
  onClaim,
  isLoading = false,
  className,
  variant = 'default',
  showQuickActions = true,
  onClick,
}: ItemCardProps) {
  const primaryImage = item.images?.[0]

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'flex gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700',
          'bg-white dark:bg-gray-800',
          'hover:border-gray-300 dark:hover:border-gray-600',
          'transition-colors cursor-pointer',
          className
        )}
        onClick={onClick}
      >
        <ItemImage
          src={primaryImage?.thumbnailUrl || primaryImage?.url}
          alt={item.title}
          className="w-20 h-20 rounded-lg shrink-0"
        />
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
              {item.title}
            </h3>
            <ItemStatusBadge status={item.status} size="sm" />
          </div>
          <ItemMeta item={item} compact showStats={false} />
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'group relative rounded-xl border border-gray-200 dark:border-gray-700',
        'bg-white dark:bg-gray-800',
        'overflow-hidden',
        'hover:border-gray-300 dark:hover:border-gray-600',
        'transition-all duration-200',
        className
      )}
    >
      <Link to={`/items/${item.id}`} className="block">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <ItemImage
            src={primaryImage?.thumbnailUrl || primaryImage?.url}
            alt={item.title}
            className="w-full h-full"
          />
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            <ItemTypeBadge type={item.type} size="sm" />
          </div>
          
          <div className="absolute top-2 right-2">
            <ItemStatusBadge status={item.status} size="sm" />
          </div>

          {/* Quick Actions */}
          {showQuickActions && (
            <ItemQuickActions
              onBookmark={onBookmark || (() => {})}
              onShare={onShare || (() => {})}
              isBookmarked={item.isBookmarked || false}
            />
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 line-clamp-2">
            {item.title}
          </h3>
          
          {item.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
              {item.description}
            </p>
          )}

          <ItemMeta item={item} compact />

          {item.tags && item.tags.length > 0 && (
            <ItemTags tags={item.tags} max={2} />
          )}
        </div>
      </Link>

      {/* Actions */}
      {(onBookmark || onClaim) && (
        <div className="px-4 pb-4">
          <ItemActions
            itemId={item.id}
            isBookmarked={item.isBookmarked}
            onBookmark={onBookmark}
            onShare={onShare}
            onClaim={onClaim}
            showClaim={item.status === 'active'}
            isLoading={isLoading}
            size="sm"
          />
        </div>
      )}
    </motion.div>
  )
})

export interface ItemCardSkeletonProps {
  variant?: 'default' | 'compact'
  className?: string
}

export function ItemCardSkeleton({ variant = 'default', className }: ItemCardSkeletonProps) {
  const { Skeleton } = require('@/pages/_components')

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'flex gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700',
          'bg-white dark:bg-gray-800',
          className
        )}
      >
        <Skeleton variant="rounded" className="w-20 h-20 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" width="80%" height={20} />
          <Skeleton variant="text" width="40%" height={14} />
          <Skeleton variant="text" width="60%" height={14} />
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-gray-200 dark:border-gray-700',
        'bg-white dark:bg-gray-800',
        'overflow-hidden',
        className
      )}
    >
      <Skeleton variant="rectangular" className="aspect-[4/3]" />
      <div className="p-4 space-y-3">
        <Skeleton variant="text" width="90%" height={20} />
        <Skeleton variant="text" width="100%" height={14} />
        <Skeleton variant="text" width="70%" height={14} />
        <div className="flex gap-4">
          <Skeleton variant="text" width="30%" height={12} />
          <Skeleton variant="text" width="40%" height={12} />
        </div>
      </div>
    </div>
  )
}
