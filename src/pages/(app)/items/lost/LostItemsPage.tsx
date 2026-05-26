import { useState, useCallback } from 'react';
import {
  PageContainer,
  PageHeader,
  ActionBar,
  SearchBar,
  FilterBar,
  ResponsiveGrid,
  EmptyState,
  ErrorState,
  PageSkeleton,
  NoResults,
  Stack,
  Inline,
} from '@/pages/_components';
import { ItemGrid } from '@/components/features/items';
import { Button } from '@/components/ui';
import {
  useLostItems,
  useClaimItem,
  useBookmarkItem,
  useUnbookmarkItem,
} from '@/hooks/domain/useLostItems';
import { Plus, RefreshCw, Grid, List } from 'lucide-react';

export function LostItemsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string | undefined>>({});
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    const timeout = setTimeout(() => {
      setDebouncedSearch(query);
    }, 300);
    return () => clearTimeout(timeout);
  }, []);

  const {
    items,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    resetFilters,
    totalCount,
  } = useLostItems({
    type: 'lost',
    initialFilters: filters,
    staleTime: 2 * 60 * 1000,
  });

  const claimMutation = useClaimItem();
  const bookmarkMutation = useBookmarkItem();
  const unbookmarkMutation = useUnbookmarkItem();

  const handleFilterChange = useCallback(
    (filterId: string, value: string) => {
      setFilters((prev) => ({
        ...prev,
        [filterId]: value === 'all' ? undefined : value,
      }));
    },
    []
  );

  const handleClearFilters = useCallback(() => {
    setFilters({});
    setSearchQuery('');
    setDebouncedSearch('');
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  }, [refetch]);

  const handleBookmark = useCallback(
    (itemId: string) => {
      const item = items.find((i) => i.id === itemId);
      if (!item) return;

      if (item.isBookmarked) {
        unbookmarkMutation.mutate(itemId);
      } else {
        bookmarkMutation.mutate(itemId);
      }
    },
    [items, bookmarkMutation, unbookmarkMutation]
  );

  const handleShare = useCallback((itemId: string) => {
    const url = `${window.location.origin}/items/${itemId}`;
    if (navigator.share) {
      navigator.share({
        title: '失物招领',
        url,
      });
    } else {
      navigator.clipboard.writeText(url);
    }
  }, []);

  const handleClaim = useCallback(
    (itemId: string) => {
      claimMutation.mutate(itemId);
    },
    [claimMutation]
  );

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const filterOptions = [
    {
      id: 'category',
      label: '分类',
      options: [
        { value: 'all', label: '全部' },
        { value: 'electronics', label: '电子产品' },
        { value: 'documents', label: '证件' },
        { value: 'clothing', label: '服饰' },
        { value: 'bags', label: '包袋' },
        { value: 'accessories', label: '配饰' },
        { value: 'keys', label: '钥匙' },
        { value: 'wallets', label: '钱包' },
        { value: 'jewelry', label: '首饰' },
        { value: 'books', label: '书籍' },
        { value: 'pets', label: '宠物' },
        { value: 'other', label: '其他' },
      ],
    },
    {
      id: 'status',
      label: '状态',
      options: [
        { value: 'all', label: '全部' },
        { value: 'active', label: '寻物中' },
        { value: 'in_progress', label: '处理中' },
        { value: 'resolved', label: '已找到' },
      ],
    },
    {
      id: 'sortBy',
      label: '排序',
      options: [
        { value: 'createdAt', label: '最新发布' },
        { value: 'date', label: '丢失日期' },
        { value: 'viewCount', label: '浏览最多' },
        { value: 'priority', label: '紧急程度' },
      ],
    },
  ];

  const currentFilters = {
    category: filters.category || 'all',
    status: filters.status || 'all',
    sortBy: filters.sortBy || 'createdAt',
  };

  const hasActiveFilters =
    debouncedSearch ||
    filters.category ||
    filters.status ||
    filters.sortBy !== 'createdAt';

  return (
    <PageContainer>
      <PageHeader
        title="寻物启事"
        description={`共 ${totalCount} 条记录`}
        breadcrumbs={[
          { label: '首页', href: '/' },
          { label: '失物招领' },
        ]}
        actions={
          <Button size="sm">
            <Plus className="w-4 h-4 mr-1" />
            发布寻物
          </Button>
        }
      />

      <Stack gap="lg">
        <ActionBar
          left={
            <div className="flex-1 max-w-md">
              <SearchBar
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="搜索失物"
                size="md"
              />
            </div>
          }
          right={
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                disabled={isFetching}
              >
                <RefreshCw
                  className={`w-4 h-4 mr-1 ${isFetching ? 'animate-spin' : ''}`}
                />
                刷新
              </Button>
              <Inline gap="xs">
                <Button
                  variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="w-4 h-4" />
                </Button>
              </Inline>
            </>
          }
        />

        <FilterBar
          filters={filterOptions}
          values={currentFilters}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
        />

        {isLoading ? (
          <PageSkeleton gridItems={9} showHeader />
        ) : items.length === 0 ? (
          hasActiveFilters ? (
            <NoResults
              searchQuery={debouncedSearch}
              onClearFilters={handleClearFilters}
            />
          ) : (
            <EmptyState
              title="暂无寻物启事"
              description="成为第一个发布寻物启事的人"
              action={{
                label: '发布寻物',
                onClick: () => {},
              }}
            />
          )
        ) : (
          <>
            <ItemGrid
              items={items}
              variant={viewMode}
              isFetchingNextPage={isFetchingNextPage}
              hasNextPage={hasNextPage}
              onLoadMore={handleLoadMore}
              onBookmark={handleBookmark}
              onShare={handleShare}
              onClaim={handleClaim}
            />

            {hasNextPage && !isFetchingNextPage && (
              <div className="flex justify-center py-4">
                <Button variant="outline" onClick={handleLoadMore}>
                  加载更多
                </Button>
              </div>
            )}
          </>
        )}
      </Stack>
    </PageContainer>
  );
}

export default LostItemsPage;
