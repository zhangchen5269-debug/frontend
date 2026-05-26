import { cn } from '@/lib/utils'
import { MapPin, Calendar, Clock, Eye, MessageSquare, Bookmark, User } from 'lucide-react'
import type { Item } from '@/types/item'

export interface ItemMetaProps {
  item: Item
  className?: string
  showLocation?: boolean
  showDate?: boolean
  showStats?: boolean
  showAuthor?: boolean
  compact?: boolean
}

export function ItemMeta({
  item,
  className,
  showLocation = true,
  showDate = true,
  showStats = true,
  showAuthor = true,
  compact = false,
}: ItemMetaProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
    })
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className={cn('space-y-2', className)}>
      {/* Location */}
      {showLocation && item.location && (
        <div className={cn(
          'flex items-center gap-1.5 text-gray-500 dark:text-gray-400',
          compact ? 'text-xs' : 'text-sm'
        )}>
          <MapPin className={cn('shrink-0', compact ? 'w-3 h-3' : 'w-4 h-4')} />
          <span className="truncate">
            {item.location.city}
            {item.location.state && `, ${item.location.state}`}
          </span>
        </div>
      )}

      {/* Date & Time */}
      {showDate && (
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex items-center gap-1.5 text-gray-500 dark:text-gray-400',
            compact ? 'text-xs' : 'text-sm'
          )}>
            <Calendar className={cn('shrink-0', compact ? 'w-3 h-3' : 'w-4 h-4')} />
            <span>{formatDate(item.date)}</span>
          </div>
          {item.time && (
            <div className={cn(
              'flex items-center gap-1.5 text-gray-500 dark:text-gray-400',
              compact ? 'text-xs' : 'text-sm'
            )}>
              <Clock className={cn('shrink-0', compact ? 'w-3 h-3' : 'w-4 h-4')} />
              <span>{item.time}</span>
            </div>
          )}
        </div>
      )}

      {/* Author */}
      {showAuthor && item.postedBy && (
        <div className={cn(
          'flex items-center gap-1.5 text-gray-500 dark:text-gray-400',
          compact ? 'text-xs' : 'text-sm'
        )}>
          <User className={cn('shrink-0', compact ? 'w-3 h-3' : 'w-4 h-4')} />
          <span className="truncate">
            {item.isAnonymous ? '匿名用户' : item.postedBy.name || item.postedBy.username}
          </span>
        </div>
      )}

      {/* Stats */}
      {showStats && (
        <div className="flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500">
          <div className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            <span>{item.viewCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            <span>{item.commentCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <Bookmark className="w-3 h-3" />
            <span>{item.bookmarkCount}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export interface ItemRewardProps {
  item: Item
  className?: string
}

export function ItemReward({ item, className }: ItemRewardProps) {
  if (!item.reward || item.reward <= 0) {
    return null
  }

  return (
    <div className={cn(
      'flex items-center gap-1.5 px-2 py-1 rounded-md bg-yellow-50 dark:bg-yellow-900/20',
      className
    )}>
      <span className="text-xs font-medium text-yellow-700 dark:text-yellow-300">
        ¥{item.reward}
      </span>
      <span className="text-xs text-yellow-600 dark:text-yellow-400">
        酬谢
      </span>
    </div>
  )
}

export interface ItemTagsProps {
  tags: string[]
  className?: string
  max?: number
}

export function ItemTags({ tags, className, max = 3 }: ItemTagsProps) {
  if (!tags || tags.length === 0) {
    return null
  }

  const displayTags = tags.slice(0, max)
  const remainingCount = tags.length - max

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {displayTags.map((tag) => (
        <span
          key={tag}
          className="px-2 py-0.5 text-xs rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
        >
          {tag}
        </span>
      ))}
      {remainingCount > 0 && (
        <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-500">
          +{remainingCount}
        </span>
      )}
    </div>
  )
}
