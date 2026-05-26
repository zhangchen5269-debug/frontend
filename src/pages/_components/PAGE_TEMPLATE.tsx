import { useState } from 'react'
import {
  PageContainer,
  PageHeader,
  PageTabs,
  SearchBar,
  FilterBar,
  ActionBar,
  ResponsiveGrid,
  Card,
  EmptyState,
  ErrorState,
  PageSkeleton,
  NoResults,
  Stack,
  Inline,
} from '../_components'
import { Button } from '@/components/ui'
import { Plus, Download, RefreshCw } from 'lucide-react'

// ============================================
// 标准列表页面模板
// ============================================

export function StandardListPageTemplate() {
  // State
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<any[]>([])
  const [selectedItems, setSelectedItems] = useState<string[]>([])

  // Handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    // Trigger search
  }

  const handleFilterChange = (filterId: string, value: string) => {
    setFilters((prev) => ({ ...prev, [filterId]: value }))
  }

  const handleClearFilters = () => {
    setFilters({})
    setSearchQuery('')
  }

  const handleRefresh = () => {
    setIsLoading(true)
    // Refresh data
  }

  const handleBulkDelete = () => {
    // Delete selected items
  }

  // Filter options
  const filterOptions = [
    {
      id: 'status',
      label: '状态',
      options: [
        { value: 'all', label: '全部' },
        { value: 'active', label: '进行中' },
        { value: 'completed', label: '已完成' },
      ],
    },
    {
      id: 'category',
      label: '分类',
      options: [
        { value: 'all', label: '全部' },
        { value: 'tech', label: '科技' },
        { value: 'business', label: '商业' },
      ],
    },
  ]

  // Tabs
  const tabs = [
    {
      id: 'all',
      label: '全部',
      badge: data.length,
      content: (
        <Stack gap="lg">
          {/* Action Bar */}
          <ActionBar
            left={
              <>
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSearch={handleSearch}
                  placeholder="搜索..."
                />
                <FilterBar
                  filters={filterOptions}
                  values={filters}
                  onChange={handleFilterChange}
                  onClear={handleClearFilters}
                />
              </>
            }
            right={
              <>
                <Button variant="outline" size="sm" onClick={handleRefresh}>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  刷新
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-1" />
                  导出
                </Button>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  新建
                </Button>
              </>
            }
          />

          {/* Content */}
          {isLoading ? (
            <PageSkeleton gridItems={6} />
          ) : error ? (
            <ErrorState error={error} onRetry={handleRefresh} />
          ) : data.length === 0 ? (
            <NoResults
              searchQuery={searchQuery}
              onClearFilters={handleClearFilters}
            />
          ) : (
            <ResponsiveGrid
              cols={{ mobile: 1, tablet: 2, desktop: 3 }}
              gap={{ mobile: 'md', tablet: 'md', desktop: 'lg' }}
            >
              {data.map((item) => (
                <Card key={item.id}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </Card>
              ))}
            </ResponsiveGrid>
          )}
        </Stack>
      ),
    },
    {
      id: 'drafts',
      label: '草稿',
      badge: 5,
      content: <div>草稿内容</div>,
    },
    {
      id: 'archived',
      label: '已归档',
      content: <div>已归档内容</div>,
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="页面标题"
        description="页面描述"
        breadcrumbs={[
          { label: '首页', href: '/' },
          { label: '列表页', href: '/list' },
          { label: '当前页' },
        ]}
        actions={
          <Button size="sm">
            <Plus className="h-4 w-4 mr-1" />
            新建
          </Button>
        }
      />

      <PageTabs tabs={tabs} />
    </PageContainer>
  )
}

// ============================================
// 详情页面模板
// ============================================

export function DetailPageTemplate() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<any>(null)

  if (isLoading) {
    return (
      <PageContainer>
        <PageSkeleton showHeader headerTitle headerDescription />
      </PageContainer>
    )
  }

  if (error) {
    return (
      <PageContainer>
        <ErrorState error={error} onRetry={() => {}} />
      </PageContainer>
    )
  }

  if (!data) {
    return (
      <PageContainer>
        <EmptyState
          title="未找到数据"
          description="该数据不存在或已被删除"
          action={{
            label: '返回列表',
            onClick: () => {},
          }}
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title={data.title}
        description={data.description}
        breadcrumbs={[
          { label: '首页', href: '/' },
          { label: '列表', href: '/list' },
          { label: '详情' },
        ]}
        actions={
          <Inline gap="md">
            <Button variant="outline" size="sm">
              编辑
            </Button>
            <Button variant="destructive" size="sm">
              删除
            </Button>
          </Inline>
        }
      />

      <Stack gap="lg">
        <Card>
          <h3>基本信息</h3>
          <p>{data.content}</p>
        </Card>
      </Stack>
    </PageContainer>
  )
}

// ============================================
// 表单页面模板
// ============================================

export function FormPageTemplate() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    // Submit form
  }

  return (
    <PageContainer maxWidth="md">
      <PageHeader
        title="新建"
        description="填写表单创建新记录"
      />

      <form onSubmit={handleSubmit}>
        <Stack gap="lg">
          <Card>
            <Stack gap="md">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  标题
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg"
                  placeholder="请输入标题"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  描述
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg"
                  rows={4}
                  placeholder="请输入描述"
                />
              </div>
            </Stack>
          </Card>

          <Inline justify="end" gap="md">
            <Button variant="outline" type="button">
              取消
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              提交
            </Button>
          </Inline>
        </Stack>
      </form>
    </PageContainer>
  )
}
