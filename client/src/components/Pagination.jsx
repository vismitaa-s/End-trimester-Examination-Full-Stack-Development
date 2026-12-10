import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pages, onPageChange }) {
  if (!pages || pages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-3 pt-4"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-sand text-ink text-sm font-medium hover:bg-dusty disabled:opacity-45 disabled:pointer-events-none transition-colors"
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        Previous
      </button>

      <span className="text-sm font-medium text-ink px-3">
        Page {page} of {pages}
      </span>

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
        className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-sand text-ink text-sm font-medium hover:bg-dusty disabled:opacity-45 disabled:pointer-events-none transition-colors"
      >
        Next
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
