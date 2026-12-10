import { useCallback, useEffect, useState } from 'react';
import { fetchPostById, fetchThreadOverview } from '../api/posts';

/**
 * Fetch a single post and its deterministic Thread Overview Panel data.
 */
export function usePost(postId) {
  const [post, setPost] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setError(null);
    try {
      const [postData, overviewData] = await Promise.all([
        fetchPostById(postId),
        fetchThreadOverview(postId),
      ]);
      setPost(postData);
      setOverview(overviewData);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load post');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    load();
  }, [load]);

  const refreshOverview = useCallback(async () => {
    if (!postId) return;
    try {
      const overviewData = await fetchThreadOverview(postId);
      setOverview(overviewData);
    } catch {
      // Keep existing overview if background refresh fails
    }
  }, [postId]);

  return { post, setPost, overview, loading, error, refetch: load, refreshOverview };
}
