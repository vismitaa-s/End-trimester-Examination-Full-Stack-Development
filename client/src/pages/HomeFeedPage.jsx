import { useMemo } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { usePosts } from '../hooks/usePosts';
import SortTabs from '../components/SortTabs';
import FilterChips from '../components/FilterChips';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';

export default function HomeFeedPage() {
  const { communities = [] } = useOutletContext() || {};
  const [searchParams, setSearchParams] = useSearchParams();

  const sort = searchParams.get('sort') || 'hot';
  const time = searchParams.get('time') || 'all';
  const flair = searchParams.get('flair') || '';
  const page = parseInt(searchParams.get('page') || '1', 10) || 1;

  const { posts, setPosts, pagination, loading, error, refetch } = usePosts({
    sort,
    time,
    flair,
    page,
    limit: 8,
  });

  const allFlairs = useMemo(() => {
    const set = new Set();
    for (const c of communities) {
      for (const f of c.settings?.flairs || []) {
        set.add(f);
      }
    }
    return Array.from(set);
  }, [communities]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || (key === 'page' && val === 1)) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    setSearchParams(next);
  };

  const handleVoted = (postId, voteResult) => {
    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId
          ? {
              ...p,
              score: voteResult.score,
              upvotes: voteResult.upvotes,
              downvotes: voteResult.downvotes,
            }
          : p
      )
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-burgundy">
            Community Feed
          </h1>
          <p className="text-sm text-ink/80">
            Curated discussions across {communities.length || 4} active communities.
          </p>
        </div>
        <Link
          to="/submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider hover:bg-burgundy/90 transition-colors sm:hidden"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Post
        </Link>
      </div>

      <SortTabs
        sort={sort}
        time={time}
        onSortChange={(nextSort) => updateParams({ sort: nextSort, page: 1 })}
        onTimeChange={(nextTime) => updateParams({ time: nextTime, page: 1 })}
      />

      <FilterChips
        flairs={allFlairs}
        selectedFlair={flair}
        onSelectFlair={(nextFlair) => updateParams({ flair: nextFlair, page: 1 })}
      />

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No threads match these filters"
          description="Try clearing the flair filter or expanding the time window."
          action={
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="px-4 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} onVoted={handleVoted} />
          ))}
        </div>
      )}

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        onPageChange={(nextPage) => updateParams({ page: nextPage })}
      />
    </div>
  );
}
