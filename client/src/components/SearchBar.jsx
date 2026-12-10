import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users, FileText } from 'lucide-react';
import { searchPlatform } from '../api/search';
import { useDebounce } from '../hooks/useDebounce';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ posts: [], communities: [] });
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setResults({ posts: [], communities: [] });
      return undefined;
    }

    const run = async () => {
      setLoading(true);
      try {
        const data = await searchPlatform(trimmed, 'all');
        if (active) {
          setResults({
            posts: (data.posts || []).slice(0, 4),
            communities: (data.communities || []).slice(0, 3),
          });
          setOpen(true);
        }
      } catch {
        // Ignore dropdown search errors
      } finally {
        if (active) setLoading(false);
      }
    };

    run();
    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const hasMatches = results.communities.length > 0 || results.posts.length > 0;

  return (
    <div ref={containerRef} className="relative flex-1 max-w-md">
      <form onSubmit={handleSubmit} role="search" className="relative">
        <label htmlFor="navbar-search" className="sr-only">
          Search Threadly posts, communities, and users
        </label>
        <Search
          className="w-4 h-4 text-burgundy/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="navbar-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.trim().length >= 2) setOpen(true);
          }}
          placeholder="Search threads, r/communities, users..."
          className="w-full pl-9 pr-4 py-2 rounded-full bg-creme text-ink placeholder:text-ink/55 text-sm border border-sand focus:border-burgundy"
        />
      </form>

      {open && query.trim().length >= 2 && (
        <div
          className="absolute left-0 right-0 mt-2 bg-creme border border-sand rounded-2xl shadow-soft overflow-hidden z-40"
          role="region"
          aria-label="Search suggestions"
        >
          {loading ? (
            <p className="px-4 py-3 text-xs text-ink/75">Searching...</p>
          ) : !hasMatches ? (
            <div className="px-4 py-3 text-xs text-ink/75">
              No quick matches. Press Enter to search all results.
            </div>
          ) : (
            <div className="divide-y divide-sand max-h-80 overflow-y-auto">
              {results.communities.length > 0 && (
                <div className="p-2">
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-burgundy">
                    Communities
                  </p>
                  {results.communities.map((comm) => (
                    <button
                      key={comm._id}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`/r/${comm.name}`);
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-dusty/50 text-sm text-ink transition-colors"
                    >
                      <Users className="w-4 h-4 text-burgundy shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-burgundy">r/{comm.name}</span>
                      <span className="text-xs text-ink/70 truncate">{comm.description}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.posts.length > 0 && (
                <div className="p-2">
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-burgundy">
                    Threads
                  </p>
                  {results.posts.map((post) => (
                    <button
                      key={post._id}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`/r/${post.community?.name || 'webdev'}/comments/${post._id}`);
                      }}
                      className="w-full text-left flex items-start gap-2.5 px-3 py-2 rounded-xl hover:bg-dusty/50 text-sm text-ink transition-colors"
                    >
                      <FileText className="w-4 h-4 text-burgundy shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">{post.title}</p>
                        <p className="text-xs text-ink/70">
                          r/{post.community?.name} • {post.score} pts
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                className="w-full px-4 py-2.5 text-xs font-semibold text-burgundy bg-sand/60 hover:bg-dusty/60 text-center transition-colors"
              >
                View all results for “{query.trim()}”
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
