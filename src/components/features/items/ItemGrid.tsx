import { memo, useRef, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { ItemCard, ItemCardSkeleton } from './ItemCard'
import type { Item } from '@/types/item'

export interface ItemGridProps {
  items: Item[]
  isLoading?: boolean
  isFetchingNextPage?: boolean
  hasNextPage?: boolean
  onBookmark?: (itemId: string) => void
  onShare?: (itemId: string) => void
  onClaim?: (itemId: string) => void
  onLoadMore?: () => void
  className?: string
  variant?: 'grid' | 'list' | 'compact'
  loadingCount?: number
}

export const ItemGrid = memo(function ItemGrid({
  items,
  isLoading = false,
  isFetchingNextPage = false,
  hasNextPage = false,
  onBookmark,
  onShare,
  onClaim,
  onLoadMore,
  className,
  variant = 'grid',
  loadingCount = 6,
}: ItemGridProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null)

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!hasNextPage || !onLoadMore || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
          onLoadMore()
        }
      },
      {
        root: null,
        rootMargin: '100px',
        threshold: 0.1,
      }
    )

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current)
    }

    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, onLoadMore])

  // Initial loading
  if (isLoading) {
    return (
      <div className={cn(variant === 'grid' && 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4', className)}>
        {Array.from({ length: loadingCount }).map((_, i) => (
          <ItemCardSkeleton key={i} variant={variant === 'compact' ? 'compact' : 'default'} />
        ))}
      </div>
    )
  }

  // Empty state
  if (!items || items.length === 0) {
    return null
  }

  return (
    <div className={className}>
      {variant === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onBookmark={onBookmark && (() => onBookmark(item.id))}
              onShare={onShare && (() => onShare(item.id))}
              onClaim={onClaim && (() => onClaim(item.id))}
              variant="default"
            />
          ))}
          
          {/* Loading more indicator */}
          {isFetchingNextPage && (
            <>
              {Array.from({ length: 3 }).map((_, i) => (
                <ItemCardSkeleton key={`loading-${i}`} />
              ))}
            </>
          )}
        </div>
      )}

      {variant === 'list' && (
        <div className="space-y-3">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onBookmark={onBookmark && (() => onBookmark(item.id))}
              onShare={onShare && (() => onShare(item.id))}
              onClaim={onClaim && (() => onClaim(item.id))}
              variant="default"
            />
          ))}
          
          {/* Loading more indicator */}
          {isFetchingNextPage && (
            <>
              {Array.from({ length: 2 }).map((_, i) => (
                <ItemCardSkeleton key={`loading-${i}`} />
              ))}
            </>
          )}
        </div>
      )}

      {variant === 'compact' && (
        <div className="space-y-2">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onBookmark={onBookmark && (() => onBookmark(item.id))}
              onShare={onShare && (() => onShare(item.id))}
              onClaim={onClaim && (() => onClaim(item.id))}
              variant="compact"
            />
          ))}
          
          {/* Loading more indicator */}
          {isFetchingNextPage && (
            <>
              {Array.from({ length: 3 }).map((_, i) => (
                <ItemCardSkeleton key={`loading-${i}`} variant="compact" />
              ))}
            </>
          )}
        </div>
      )}

      {/* Intersection observer target */}
      <div ref={loadMoreRef} className="h-4" />
    </div>
  )
})

export interface ItemListContainerProps {
  children: React.ReactNode
  header?: React.ReactNode
  footer?: React.ReactNode
  empty?: React.ReactNode
  loading?: React.ReactNode
  className?: string
  isEmpty?: boolean
  isLoading?: boolean
}

export function ItemListContainer({
  children,
  header,
  footer,
  empty,
  loading,
  className,
  isEmpty = false,
  isLoading = false,
}: ItemListContainerProps) {
  if (isLoading) {
    return (
      <div className={cn('space-y-4', className)}>
        {loading}
      </div>
    )
  }

  if (isEmpty) {
    return (
      <div className={cn('space-y-4', className)}>
        {empty}
      </div>
    )
  }

  return (
    <div className={cn('space-y-4', className)}>
      {header}
      {children}
      {footer}
    </div>
  )
}
