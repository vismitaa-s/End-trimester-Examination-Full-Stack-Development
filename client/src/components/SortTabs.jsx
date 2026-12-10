import { Flame, Clock, Trophy } from 'lucide-react';

const SORT_OPTIONS = [
  { key: 'hot', label: 'Hot', icon: Flame },
  { key: 'new', label: 'New', icon: Clock },
  { key: 'top', label: 'Top', icon: Trophy },
];

const TIME_OPTIONS = [
  { key: 'day', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'all', label: 'All Time' },
];

export default function SortTabs({ sort, time, onSortChange, onTimeChange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-sand/75 border border-sand rounded-2xl px-4 py-2.5 shadow-soft">
      <div className="flex items-center gap-2" role="group" aria-label="Sort posts">
        {SORT_OPTIONS.map(({ key, label, icon: Icon }) => {
          const active = sort === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSortChange(key)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors ${
                active
                  ? 'bg-burgundy text-creme shadow-sm'
                  : 'bg-creme text-ink hover:bg-dusty/70'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      {sort === 'top' && (
        <div className="flex items-center gap-1.5" role="group" aria-label="Time range">
          {TIME_OPTIONS.map(({ key, label }) => {
            const active = time === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onTimeChange(key)}
                aria-pressed={active}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  active
                    ? 'bg-dusty text-ink border border-burgundy/40 font-semibold'
                    : 'bg-creme/70 text-ink/80 hover:bg-dusty/50'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
