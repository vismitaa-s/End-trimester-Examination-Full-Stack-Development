import { useCallback, useEffect, useState } from 'react';
import { fetchComments } from '../api/comments';

/**
 * Fetch comments for a post using the active Thread Overview filter.
 */
export function useComments(postId, filter = 'all') {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchComments(postId, filter);
      setComments(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load comments');
    } finally {
      setLoading(false);
    }
  }, [postId, filter]);

  useEffect(() => {
    load();
  }, [load]);

  return { comments, setComments, loading, error, refetch: load };
}
