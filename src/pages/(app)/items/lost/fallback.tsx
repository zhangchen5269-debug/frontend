import { PageSkeleton } from '@/pages/_components'
import { AppLayout } from '@/layouts/AppLayout'

/**
 * LostItemsPage Route Fallback Component
 * 使用 PageSkeleton 作为路由懒加载的 fallback
 */
export function LostItemsPageFallback() {
  return (
    <AppLayout>
      <PageSkeleton showHeader headerTitle headerDescription tabs filterBar gridItems={9} />
    </AppLayout>
  )
}

/**
 * Page-level Fallback Wrapper
 * 用于路由懒加载时的 Suspense fallback
 */
export function LostItemsPageRouteFallback() {
  return <LostItemsPageFallback />
}
