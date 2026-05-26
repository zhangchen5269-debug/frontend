import { memo } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import { Bookmark, Share2, MoreHorizontal, Check, X } from 'lucide-react'

export interface ItemActionsProps {
  itemId: string
  isBookmarked?: boolean
  isLoading?: boolean
  onBookmark?: () => void
  onShare?: () => void
  onMore?: () => void
  onClaim?: () => void
  onCancel?: () => void
  showClaim?: boolean
  showCancel?: boolean
  className?: string
  size?: 'sm' | 'md'
}

export const ItemActions = memo(function ItemActions({
  itemId,
  isBookmarked = false,
  isLoading = false,
  onBookmark,
  onShare,
  onMore,
  onClaim,
  onCancel,
  showClaim = false,
  showCancel = false,
  className,
  size = 'sm',
}: ItemActionsProps) {
  const buttonSize = size === 'sm' ? 'sm' : 'md'
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {/* Bookmark */}
      {onBookmark && (
        <Button
          variant="ghost"
          size={buttonSize}
          onClick={onBookmark}
          disabled={isLoading}
          className={cn(
            'hover:text-blue-600 dark:hover:text-blue-400',
            isBookmarked && 'text-blue-600 dark:text-blue-400'
          )}
        >
          <Bookmark className={iconSize} fill={isBookmarked ? 'currentColor' : 'none'} />
        </Button>
      )}

      {/* Share */}
      {onShare && (
        <Button
          variant="ghost"
          size={buttonSize}
          onClick={onShare}
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          <Share2 className={iconSize} />
        </Button>
      )}

      {/* Claim */}
      {showClaim && onClaim && (
        <Button
          variant="primary"
          size={buttonSize}
          onClick={onClaim}
          disabled={isLoading}
        >
          <Check className={iconSize} />
          认领
        </Button>
      )}

      {/* Cancel */}
      {showCancel && onCancel && (
        <Button
          variant="outline"
          size={buttonSize}
          onClick={onCancel}
          disabled={isLoading}
        >
          <X className={iconSize} />
          取消
        </Button>
      )}

      {/* More */}
      {onMore && (
        <Button
          variant="ghost"
          size={buttonSize}
          onClick={onMore}
          className="hover:text-gray-600 dark:hover:text-gray-400"
        >
          <MoreHorizontal className={iconSize} />
        </Button>
      )}
    </div>
  )
})

export interface ItemQuickActionsProps {
  onBookmark: () => void
  onShare: () => void
  isBookmarked: boolean
  className?: string
}

export function ItemQuickActions({
  onBookmark,
  onShare,
  isBookmarked,
  className,
}: ItemQuickActionsProps) {
  return (
    <div
      className={cn(
        'absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity',
        className
      )}
    >
      <button
        onClick={(e) => {
          e.stopPropagation()
          onBookmark()
        }}
        className={cn(
          'p-1.5 rounded-full backdrop-blur-sm transition-colors',
          'bg-white/90 dark:bg-gray-800/90',
          'hover:bg-white dark:hover:bg-gray-700',
          isBookmarked && 'text-blue-600 dark:text-blue-400'
        )}
      >
        <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onShare()
        }}
        className={cn(
          'p-1.5 rounded-full backdrop-blur-sm transition-colors',
          'bg-white/90 dark:bg-gray-800/90',
          'hover:bg-white dark:hover:bg-gray-700'
        )}
      >
        <Share2 className="w-4 h-4" />
      </button>
    </div>
  )
}
