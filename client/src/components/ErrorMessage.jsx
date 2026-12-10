import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function ErrorMessage({ message = 'Unable to load data.', onRetry = null }) {
  return (
    <div
      role="alert"
      className="bg-sand border border-burgundy/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-burgundy shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-burgundy">Something went wrong</p>
          <p className="text-sm text-ink/85">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider hover:bg-burgundy/90 transition-colors shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}
