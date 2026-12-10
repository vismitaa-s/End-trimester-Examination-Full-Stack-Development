/**
 * Format an ISO timestamp into a concise relative string (e.g. "3h ago").
 */
export function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diffSeconds < 60) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Extract human-readable error message and field-level error map from an Axios error.
 */
export function parseApiError(error, fallback = 'Something went wrong. Please try again.') {
  const payload = error?.response?.data;
  const fieldErrors = {};
  if (Array.isArray(payload?.errors)) {
    for (const item of payload.errors) {
      if (item.field && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }
  return {
    message: payload?.message || error?.message || fallback,
    fieldErrors,
  };
}
