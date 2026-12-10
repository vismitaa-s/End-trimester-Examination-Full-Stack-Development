const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'op', label: 'OP Replies' },
  { key: 'pinned', label: 'Pinned' },
  { key: 'top', label: 'Top' },
];

export default function CommentFilterBar({ activeFilter, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter thread comments">
      <span className="text-xs font-semibold uppercase tracking-wider text-burgundy mr-1">
        View:
      </span>
      {FILTERS.map((f) => {
        const isActive = activeFilter === f.key;
        return (
          <button
            key={f.key}
            type="button"
            onClick={() => onChange(f.key)}
            aria-pressed={isActive}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-burgundy text-creme'
                : 'bg-creme text-ink border border-sand hover:bg-dusty/70'
            }`}
          >
            {f.label}
          </button>
        );
      })}
    </div>
  );
}
