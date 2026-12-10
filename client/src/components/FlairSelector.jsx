import { Tag } from 'lucide-react';

export default function FlairSelector({
  flairs = [],
  selectedFlair = '',
  flairRequired = false,
  onSelect,
  error = '',
}) {
  if (!flairs || flairs.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy">
          <Tag className="w-4 h-4" aria-hidden="true" />
          Flair {flairRequired ? '(Required)' : '(Optional)'}
        </span>
        {selectedFlair && !flairRequired && (
          <button
            type="button"
            onClick={() => onSelect('')}
            className="text-xs text-burgundy hover:underline"
          >
            Clear flair
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Select post flair">
        {flairs.map((flair) => {
          const active = selectedFlair === flair;
          return (
            <button
              key={flair}
              type="button"
              onClick={() => onSelect(active && !flairRequired ? '' : flair)}
              aria-pressed={active}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                active
                  ? 'bg-burgundy text-creme'
                  : 'bg-creme text-ink border border-sand hover:bg-dusty/70'
              }`}
            >
              {flair}
            </button>
          );
        })}
      </div>

      {error && <p className="text-xs font-medium text-burgundy">{error}</p>}
    </div>
  );
}
