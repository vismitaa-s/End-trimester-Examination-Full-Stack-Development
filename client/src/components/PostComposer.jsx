import { FileText, Link2, Image as ImageIcon, AlertCircle, AlertTriangle, RotateCcw } from 'lucide-react';
import FlairSelector from './FlairSelector';
import DuplicatePostWarning from './DuplicatePostWarning';

const POST_TYPES = [
  { key: 'text', label: 'Text', icon: FileText },
  { key: 'link', label: 'Link', icon: Link2 },
  { key: 'image', label: 'Image', icon: ImageIcon },
];

export default function PostComposer({
  draft,
  dispatch,
  communities = [],
  selectedCommunity,
  errors = [],
  warnings = [],
  similarPosts = [],
  serverErrors = {},
  submitting = false,
  onSubmit,
  onResetDraft,
}) {
  const fieldErrors = {};
  for (const err of errors) {
    if (err.field && !fieldErrors[err.field]) {
      fieldErrors[err.field] = err.message;
    }
  }
  const fieldWarnings = {};
  for (const warn of warnings) {
    if (warn.field && !fieldWarnings[warn.field]) {
      fieldWarnings[warn.field] = warn.message;
    }
  }

  const combinedTitleError = serverErrors.title || fieldErrors.title;
  const combinedUrlError = serverErrors.url || fieldErrors.url;
  const combinedBodyError = serverErrors.body || fieldErrors.body;
  const combinedFlairError = serverErrors.flair || fieldErrors.flair;

  const isDisabled = submitting || !draft.community || !draft.title.trim() || errors.length > 0;
  const disabledReason = !draft.community
    ? 'Select a community first'
    : !draft.title.trim()
    ? 'Enter a post title'
    : errors.length > 0
    ? errors[0].message
    : '';

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="bg-sand/75 border border-sand rounded-2xl p-5 sm:p-6 shadow-soft space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-editorial text-xl font-bold text-burgundy">Draft Your Thread</h2>
        <button
          type="button"
          onClick={onResetDraft}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Clear saved draft
        </button>
      </div>

      {/* Community selector */}
      <div className="space-y-1.5">
        <label htmlFor="composer-community" className="block text-sm font-semibold text-burgundy">
          Community
        </label>
        <select
          id="composer-community"
          value={draft.community}
          onChange={(e) => dispatch({ type: 'SET_COMMUNITY', value: e.target.value })}
          className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink"
        >
          <option value="">Choose a community...</option>
          {communities.map((c) => (
            <option key={c._id} value={c.name}>
              r/{c.name}
            </option>
          ))}
        </select>
        {serverErrors.community && (
          <p className="text-xs font-medium text-burgundy">{serverErrors.community}</p>
        )}
      </div>

      {/* Post type tabs */}
      <div className="space-y-1.5">
        <span className="block text-sm font-semibold text-burgundy">Post Format</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Post type">
          {POST_TYPES.map(({ key, label, icon: Icon }) => {
            const active = draft.type === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => dispatch({ type: 'SET_FIELD', field: 'type', value: key })}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-burgundy text-creme'
                    : 'bg-creme text-ink border border-sand hover:bg-dusty/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Title with live character counter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="composer-title" className="block text-sm font-semibold text-burgundy">
            Title
          </label>
          <span className="text-xs text-ink/75 tabular-nums">
            {draft.title.length}/300
            {selectedCommunity?.settings?.minTitleLength
              ? ` (min ${selectedCommunity.settings.minTitleLength})`
              : ''}
          </span>
        </div>
        <input
          id="composer-title"
          type="text"
          maxLength={300}
          value={draft.title}
          onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'title', value: e.target.value })}
          placeholder="Write a clear, engaging headline..."
          className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/50"
        />
        {combinedTitleError && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-burgundy">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {combinedTitleError}
          </p>
        )}
        {!combinedTitleError && fieldWarnings.title && (
          <p className="flex items-center gap-1.5 text-xs font-medium bg-dusty/60 text-ink px-3 py-1.5 rounded-xl">
            <AlertTriangle className="w-3.5 h-3.5 text-burgundy shrink-0" aria-hidden="true" />
            {fieldWarnings.title}
          </p>
        )}
      </div>

      {/* Similar post duplicate check */}
      <DuplicatePostWarning similarPosts={similarPosts} />

      {/* URL input for link or image posts */}
      {(draft.type === 'link' || draft.type === 'image') && (
        <div className="space-y-1.5">
          <label htmlFor="composer-url" className="block text-sm font-semibold text-burgundy">
            {draft.type === 'image' ? 'Image URL' : 'External Link URL'}
          </label>
          <input
            id="composer-url"
            type="url"
            value={draft.url}
            onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'url', value: e.target.value })}
            placeholder="https://example.com/resource"
            className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/50"
          />
          {combinedUrlError && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-burgundy">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {combinedUrlError}
            </p>
          )}
        </div>
      )}

      {/* Body textarea */}
      <div className="space-y-1.5">
        <label htmlFor="composer-body" className="block text-sm font-semibold text-burgundy">
          Body {draft.type === 'text' ? '(Optional details)' : '(Commentary)'}
        </label>
        <textarea
          id="composer-body"
          rows={6}
          value={draft.body}
          onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'body', value: e.target.value })}
          placeholder="Share context, reasoning, or questions to spark thoughtful replies..."
          className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/50"
        />
        {combinedBodyError && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-burgundy">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {combinedBodyError}
          </p>
        )}
        {!combinedBodyError && fieldWarnings.body && (
          <p className="flex items-center gap-1.5 text-xs font-medium bg-dusty/60 text-ink px-3 py-1.5 rounded-xl">
            <AlertTriangle className="w-3.5 h-3.5 text-burgundy shrink-0" aria-hidden="true" />
            {fieldWarnings.body}
          </p>
        )}
      </div>

      {/* Flair selector */}
      <FlairSelector
        flairs={selectedCommunity?.settings?.flairs || []}
        selectedFlair={draft.flair}
        flairRequired={selectedCommunity?.settings?.flairRequired}
        onSelect={(flair) => dispatch({ type: 'SET_FIELD', field: 'flair', value: flair })}
        error={combinedFlairError}
      />
      {!combinedFlairError && fieldWarnings.flair && (
        <p className="flex items-center gap-1.5 text-xs font-medium bg-dusty/60 text-ink px-3 py-1.5 rounded-xl">
          <AlertTriangle className="w-3.5 h-3.5 text-burgundy shrink-0" aria-hidden="true" />
          {fieldWarnings.flair}
        </p>
      )}

      {/* Submit bar with disabled tooltip explanation */}
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-ink/10">
        <p className="text-xs text-ink/75">
          {errors.length > 0 ? (
            <span className="text-burgundy font-semibold">Blocked: {disabledReason}</span>
          ) : (
            'Draft autosaves locally as you write.'
          )}
        </p>
        <div title={isDisabled ? disabledReason : 'Publish post'}>
          <button
            type="submit"
            disabled={isDisabled}
            className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-burgundy text-creme text-sm font-semibold uppercase tracking-wider hover:bg-burgundy/90 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Publishing...' : 'Publish Post'}
          </button>
        </div>
      </div>
    </form>
  );
}
