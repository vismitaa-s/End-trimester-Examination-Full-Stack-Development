import { useEffect, useMemo, useReducer, useState } from 'react';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { createPost } from '../api/posts';
import { useRuleValidation } from '../hooks/useRuleValidation';
import { useToast } from '../context/ToastContext';
import PostComposer from '../components/PostComposer';
import CommunityRulesPanel from '../components/CommunityRulesPanel';
import { parseApiError } from '../utils/formatters';

const DRAFT_STORAGE_KEY = 'threadly_post_draft';

const INITIAL_DRAFT = {
  community: '',
  type: 'text',
  title: '',
  body: '',
  url: '',
  flair: '',
};

function draftReducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_COMMUNITY':
      return { ...state, community: action.value, flair: '' };
    case 'RESET':
      return { ...INITIAL_DRAFT, community: action.community || '' };
    default:
      return state;
  }
}

function loadInitialDraft(defaultCommunity) {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...INITIAL_DRAFT,
        ...parsed,
        community: defaultCommunity || parsed.community || '',
      };
    }
  } catch {
    // Ignore invalid JSON in localStorage
  }
  return { ...INITIAL_DRAFT, community: defaultCommunity || '' };
}

export default function CreatePostPage() {
  const { communities = [] } = useOutletContext() || {};
  const [searchParams] = useSearchParams();
  const initialComm = searchParams.get('community') || '';

  const [draft, dispatch] = useReducer(draftReducer, initialComm, loadInitialDraft);
  const [serverErrors, setServerErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { addToast } = useToast();

  // Default to first community if none selected once communities load
  useEffect(() => {
    if (!draft.community && communities.length > 0) {
      dispatch({ type: 'SET_COMMUNITY', value: communities[0].name });
    }
  }, [communities, draft.community]);

  // Autosave draft to localStorage
  useEffect(() => {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  }, [draft]);

  const selectedCommunity = useMemo(
    () => communities.find((c) => c.name === draft.community) || null,
    [communities, draft.community]
  );

  const { errors, warnings, similarPosts, validating } = useRuleValidation(draft, draft.community);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerErrors({});

    // Client-side validation before sending request
    const localErrors = {};
    if (!draft.community) localErrors.community = 'Please choose a community.';
    if (!draft.title.trim()) localErrors.title = 'Title is required.';
    if ((draft.type === 'link' || draft.type === 'image') && !draft.url.trim()) {
      localErrors.url = 'Please provide a valid URL starting with https:// or http://.';
    }
    if (Object.keys(localErrors).length > 0) {
      setServerErrors(localErrors);
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPost({
        community: draft.community,
        type: draft.type,
        title: draft.title.trim(),
        body: draft.body.trim(),
        url: draft.url.trim(),
        flair: draft.flair,
      });

      localStorage.removeItem(DRAFT_STORAGE_KEY);
      addToast('Your thread has been published!');
      navigate(`/r/${created.community?.name || draft.community}/comments/${created._id}`);
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to publish post');
      setServerErrors(parsed.fieldErrors);
      addToast(parsed.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetDraft = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    dispatch({ type: 'RESET', community: communities[0]?.name || '' });
    setServerErrors({});
    addToast('Draft cleared.', 'info');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-burgundy">
          Create a Post
        </h1>
        <p className="text-sm text-ink/80">
          Rule-aware composer: community rules and duplicate threads are checked live as you write.
        </p>
      </div>

      {/* Two columns on desktop, stacked on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <PostComposer
          draft={draft}
          dispatch={dispatch}
          communities={communities}
          selectedCommunity={selectedCommunity}
          errors={errors}
          warnings={warnings}
          similarPosts={similarPosts}
          serverErrors={serverErrors}
          submitting={submitting}
          onSubmit={handleSubmit}
          onResetDraft={handleResetDraft}
        />

        <CommunityRulesPanel
          community={selectedCommunity}
          errors={errors}
          warnings={warnings}
          validating={validating}
        />
      </div>
    </div>
  );
}
