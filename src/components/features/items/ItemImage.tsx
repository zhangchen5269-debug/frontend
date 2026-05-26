import { useState, type CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ANIMATION_DURATIONS } from '@/pages/_components'
import { ImageOff } from 'lucide-react'

export interface ItemImageProps {
  src?: string
  alt: string
  className?: string
  aspectRatio?: 'square' | 'video' | 'auto'
  onLoad?: () => void
  onError?: () => void
}

const aspectRatioClasses = {
  square: 'aspect-square',
  video: 'aspect-video',
  auto: '',
}

export function ItemImage({
  src,
  alt,
  className,
  aspectRatio = 'square',
  onLoad,
  onError,
}: ItemImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)

  const handleLoad = () => {
    setIsLoaded(true)
    onLoad?.()
  }

  const handleError = () => {
    setHasError(true)
    onError?.()
  }

  if (hasError || !src) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gray-100 dark:bg-gray-800',
          aspectRatioClasses[aspectRatio],
          className
        )}
      >
        <div className="text-gray-400 dark:text-gray-600">
          <ImageOff className="w-12 h-12" />
        </div>
      </div>
    )
  }

  return (
    <div className={cn('relative overflow-hidden', aspectRatioClasses[aspectRatio], className)}>
      {!isLoaded && (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse" />
      )}
      
      <motion.img
        src={src}
        alt={alt}
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoaded ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          'w-full h-full object-cover',
          !isLoaded && 'opacity-0'
        )}
        loading="lazy"
      />
    </div>
  )
}

export interface LazyImageProps extends ItemImageProps {
  threshold?: number
  rootMargin?: string
}

export function LazyImage({
  threshold = 0.1,
  rootMargin = '50px',
  className,
  ...props
}: LazyImageProps) {
  const [isInView, setIsInView] = useState(false)
  const [ref, setRef] = useState<HTMLDivElement | null>(null)

  useState(() => {
    if (!ref) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { threshold, rootMargin }
    )

    observer.observe(ref)

    return () => observer.disconnect()
  })

  if (!isInView) {
    return (
      <div
        ref={setRef}
        className={cn(
          'flex items-center justify-center bg-gray-200 dark:bg-gray-700 animate-pulse',
          className
        )}
      />
    )
  }

  return <ItemImage {...props} className={className} />
}
