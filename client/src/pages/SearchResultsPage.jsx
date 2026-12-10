import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Users, Award } from 'lucide-react';
import { searchPlatform } from '../api/search';
import PostCard from '../components/PostCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';

const TABS = [
  { key: 'posts', label: 'Posts' },
  { key: 'communities', label: 'Communities' },
  { key: 'users', label: 'Users' },
];

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const activeTab = searchParams.get('type') || 'posts';

  const [results, setResults] = useState({ posts: [], communities: [], users: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!q.trim()) return;
    let active = true;
    setLoading(true);
    setError(null);
    searchPlatform(q, 'all')
      .then((data) => {
        if (active) setResults(data || { posts: [], communities: [], users: [] });
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Search failed');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q]);

  const setTab = (type) => {
    const next = new URLSearchParams(searchParams);
    next.set('type', type);
    setSearchParams(next);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-burgundy">
          Search Results
        </h1>
        <p className="text-sm text-ink/80">
          {q ? `Showing matches for “${q}”` : 'Enter a query in the search bar above.'}
        </p>
      </div>

      <div className="flex items-center gap-2" role="tablist" aria-label="Search result types">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          const count = results[tab.key]?.length || 0;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(tab.key)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                active
                  ? 'bg-burgundy text-creme'
                  : 'bg-sand/80 text-ink hover:bg-dusty/70'
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : !q.trim() ? (
        <EmptyState
          title="Start searching"
          description="Type at least two characters in the top search bar to explore posts, communities, and members."
        />
      ) : activeTab === 'posts' ? (
        results.posts.length === 0 ? (
          <EmptyState title="No matching posts" description="Try another keyword or check Communities." />
        ) : (
          <div className="space-y-4">
            {results.posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )
      ) : activeTab === 'communities' ? (
        results.communities.length === 0 ? (
          <EmptyState title="No matching communities" description="Try a broader search term." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.communities.map((comm) => (
              <Link
                key={comm._id}
                to={`/r/${comm.name}`}
                className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft hover:border-burgundy/40 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-lg font-bold text-burgundy">
                    r/{comm.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-ink/75">
                    <Users className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
                    {comm.memberCount ?? 0}
                  </span>
                </div>
                <p className="text-sm text-ink/85">{comm.description}</p>
              </Link>
            ))}
          </div>
        )
      ) : results.users.length === 0 ? (
        <EmptyState title="No matching users" description="No member usernames matched that query." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.users.map((u) => (
            <div
              key={u._id}
              className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft flex items-center justify-between"
            >
              <div>
                <p className="font-semibold text-burgundy">u/{u.username}</p>
                <p className="text-xs text-ink/75">
                  {u.joinedCommunities?.length || 0} communities joined
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-dusty text-ink text-xs font-semibold">
                <Award className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
                {u.karma ?? 0} karma
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
