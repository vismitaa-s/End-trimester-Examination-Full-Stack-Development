import { useCallback, useEffect, useState } from 'react';
import { fetchPosts } from '../api/posts';

/**
 * Fetch and manage paginated posts with search, community, flair, sort, and time filters.
 */
export function usePosts(filters) {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPosts(filters);
      setPosts(data.posts || []);
      setPagination({
        total: data.total || 0,
        page: data.page || 1,
        pages: data.pages || 1,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load posts');
    } finally {
      setLoading(false);
    }
  }, [
    filters.community,
    filters.flair,
    filters.sort,
    filters.time,
    filters.search,
    filters.page,
    filters.limit,
  ]);

  useEffect(() => {
    load();
  }, [load]);

  return { posts, setPosts, pagination, loading, error, refetch: load };
}
