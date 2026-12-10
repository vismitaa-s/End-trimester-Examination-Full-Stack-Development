import { Tag } from 'lucide-react';

export default function FilterChips({ flairs = [], selectedFlair = '', onSelectFlair }) {
  if (!flairs || flairs.length === 0) return null;

  return (
    <div
      className="flex items-center gap-2 overflow-x-auto pb-1"
      role="group"
      aria-label="Filter by flair"
    >
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy shrink-0 mr-1">
        <Tag className="w-3.5 h-3.5" aria-hidden="true" />
        Flair:
      </span>
      <button
        type="button"
        onClick={() => onSelectFlair('')}
        aria-pressed={!selectedFlair}
        className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 transition-colors ${
          !selectedFlair
            ? 'bg-burgundy text-creme'
            : 'bg-sand text-ink hover:bg-dusty/70'
        }`}
      >
        All
      </button>
      {flairs.map((flair) => {
        const active = selectedFlair === flair;
        return (
          <button
            key={flair}
            type="button"
            onClick={() => onSelectFlair(active ? '' : flair)}
            aria-pressed={active}
            className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 transition-colors ${
              active
                ? 'bg-dusty text-ink border border-burgundy/40 font-semibold'
                : 'bg-sand/80 text-ink hover:bg-dusty/60'
            }`}
          >
            {flair}
          </button>
        );
      })}
    </div>
  );
}
