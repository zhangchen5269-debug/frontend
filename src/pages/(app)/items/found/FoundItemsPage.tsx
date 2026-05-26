import { PageContainer, PageHeader, EmptyState } from '@/pages/_components'

/**
 * Found Items Page (Placeholder)
 * 失物招领页面（占位符）
 */
export function FoundItemsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="失物招领"
        description="查找已找到的物品"
        breadcrumbs={[
          { label: '首页', href: '/' },
          { label: '失物招领' },
        ]}
      />
      <EmptyState
        title="页面开发中"
        description="失物招领页面正在开发中，敬请期待"
      />
    </PageContainer>
  )
}

export default FoundItemsPage
