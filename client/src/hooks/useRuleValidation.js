import { useEffect, useState } from 'react';
import { fetchSimilarPosts, validatePostDraft } from '../api/posts';
import { useDebounce } from './useDebounce';

/**
 * Debounced (400ms) rule validation and duplicate post detection for the Rule-Aware Post Composer.
 */
export function useRuleValidation(draft, community) {
  const [validation, setValidation] = useState({ errors: [], warnings: [] });
  const [similarPosts, setSimilarPosts] = useState([]);
  const [validating, setValidating] = useState(false);

  const debouncedTitle = useDebounce(draft.title, 400);
  const debouncedBody = useDebounce(draft.body, 400);
  const debouncedUrl = useDebounce(draft.url, 400);

  useEffect(() => {
    let active = true;
    if (!community) {
      setValidation({ errors: [], warnings: [] });
      setSimilarPosts([]);
      return undefined;
    }

    const runValidation = async () => {
      setValidating(true);
      try {
        const result = await validatePostDraft({
          community,
          title: debouncedTitle,
          body: debouncedBody,
          type: draft.type,
          url: debouncedUrl,
          flair: draft.flair,
        });
        if (active) {
          setValidation(result || { errors: [], warnings: [] });
        }
      } catch {
        // Ignore transient validation error
      } finally {
        if (active) setValidating(false);
      }
    };

    runValidation();
    return () => {
      active = false;
    };
  }, [community, debouncedTitle, debouncedBody, debouncedUrl, draft.type, draft.flair]);

  useEffect(() => {
    let active = true;
    if (!debouncedTitle || debouncedTitle.trim().length < 5) {
      setSimilarPosts([]);
      return undefined;
    }

    const checkSimilar = async () => {
      try {
        const matches = await fetchSimilarPosts('new', debouncedTitle, community);
        if (active) {
          setSimilarPosts(matches || []);
        }
      } catch {
        if (active) setSimilarPosts([]);
      }
    };

    checkSimilar();
    return () => {
      active = false;
    };
  }, [debouncedTitle, community]);

  return {
    errors: validation.errors || [],
    warnings: validation.warnings || [],
    similarPosts,
    validating,
  };
}
