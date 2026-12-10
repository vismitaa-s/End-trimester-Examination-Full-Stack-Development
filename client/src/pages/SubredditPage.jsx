import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { Users, ShieldCheck, Plus } from 'lucide-react';
import { fetchCommunityByName, toggleJoinCommunity } from '../api/communities';
import { usePosts } from '../hooks/usePosts';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SortTabs from '../components/SortTabs';
import FilterChips from '../components/FilterChips';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Badge from '../components/Badge';

export default function SubredditPage() {
  const { name } = useParams();
  const { setRightPanelContent, refreshCommunities } = useOutletContext() || {};
  const { user, isAuthenticated, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [community, setCommunity] = useState(null);
  const [commLoading, setCommLoading] = useState(true);
  const [commError, setCommError] = useState(null);
  const [joining, setJoining] = useState(false);

  const sort = searchParams.get('sort') || 'hot';
  const time = searchParams.get('time') || 'all';
  const flair = searchParams.get('flair') || '';
  const page = parseInt(searchParams.get('page') || '1', 10) || 1;

  const { posts, setPosts, pagination, loading, error, refetch } = usePosts({
    community: name,
    sort,
    time,
    flair,
    page,
    limit: 8,
  });

  useEffect(() => {
    let active = true;
    setCommLoading(true);
    setCommError(null);
    fetchCommunityByName(name)
      .then((data) => {
        if (active) setCommunity(data);
      })
      .catch((err) => {
        if (active) setCommError(err.response?.data?.message || 'Community not found');
      })
      .finally(() => {
        if (active) setCommLoading(false);
      });
    return () => {
      active = false;
    };
  }, [name]);

  // Populate contextual right panel on desktop with this community's rules
  useEffect(() => {
    if (!setRightPanelContent || !community) return;
    setRightPanelContent(
      <section className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft space-y-4">
        <div className="flex items-center gap-2 text-burgundy">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <h2 className="font-editorial text-base font-bold">r/{community.name} Rules</h2>
        </div>
        <ol className="space-y-2.5 text-xs">
          {(community.rules || []).map((rule, idx) => (
            <li key={rule._id || rule.title} className="bg-creme/80 border border-sand rounded-xl p-3">
              <p className="font-semibold text-burgundy">
                {idx + 1}. {rule.title}
              </p>
              <p className="text-ink/80 mt-0.5 leading-relaxed">{rule.description}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }, [community, setRightPanelContent]);

  const isMember = Boolean(
    user?._id &&
      community?.members?.some((m) => (m?._id || m)?.toString() === user._id.toString())
  );

  const handleToggleJoin = async () => {
    if (!isAuthenticated) {
      addToast('Sign in to join communities.', 'info');
      return;
    }
    setJoining(true);
    try {
      const res = await toggleJoinCommunity(name);
      setCommunity((prev) =>
        prev
          ? {
              ...prev,
              memberCount: res.memberCount,
              members: res.joined
                ? [...(prev.members || []), user._id]
                : (prev.members || []).filter((id) => (id?._id || id)?.toString() !== user._id.toString()),
            }
          : prev
      );
      await Promise.all([refreshUser(), refreshCommunities?.()]);
      addToast(res.joined ? `Joined r/${name}` : `Left r/${name}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to update membership', 'error');
    } finally {
      setJoining(false);
    }
  };

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || (key === 'page' && val === 1)) next.delete(key);
      else next.set(key, String(val));
    });
    setSearchParams(next);
  };

  const handleVoted = (postId, voteResult) => {
    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId
          ? { ...p, score: voteResult.score, upvotes: voteResult.upvotes, downvotes: voteResult.downvotes }
          : p
      )
    );
  };

  if (commLoading) return <LoadingSkeleton count={3} />;
  if (commError) return <ErrorMessage message={commError} />;

  return (
    <div className="space-y-4">
      {/* Community Header */}
      <section className="bg-sand/85 border border-sand rounded-2xl p-5 sm:p-6 shadow-soft space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-burgundy">
                r/{community.name}
              </h1>
              <Badge variant="dusty">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                {community.memberCount ?? community.members?.length ?? 0} members
              </Badge>
            </div>
            <p className="text-sm text-ink/90 mt-1.5 leading-relaxed">{community.description}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleJoin}
              disabled={joining}
              className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ${
                isMember
                  ? 'bg-creme text-burgundy border border-burgundy/40 hover:bg-dusty/60'
                  : 'bg-burgundy text-creme hover:bg-burgundy/90'
              }`}
            >
              {joining ? 'Saving...' : isMember ? 'Joined' : 'Join Community'}
            </button>
            <Link
              to={`/submit?community=${community.name}`}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-creme text-burgundy text-xs font-semibold border border-sand hover:bg-dusty/60 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Post
            </Link>
          </div>
        </div>
      </section>

      <SortTabs
        sort={sort}
        time={time}
        onSortChange={(nextSort) => updateParams({ sort: nextSort, page: 1 })}
        onTimeChange={(nextTime) => updateParams({ time: nextTime, page: 1 })}
      />

      <FilterChips
        flairs={community.settings?.flairs || []}
        selectedFlair={flair}
        onSelectFlair={(nextFlair) => updateParams({ flair: nextFlair, page: 1 })}
      />

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : posts.length === 0 ? (
        <EmptyState
          title={`No posts in r/${community.name} yet`}
          description="Be the first member to start a conversation here."
          action={
            <Link
              to={`/submit?community=${community.name}`}
              className="inline-flex px-4 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider"
            >
              Create First Post
            </Link>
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
