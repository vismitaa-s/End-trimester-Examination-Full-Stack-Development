import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, MessageSquare, Users, UserCheck } from 'lucide-react';

export default function ThreadSummaryCard({ overview }) {
  const [collapsed, setCollapsed] = useState(false);

  if (!overview) return null;

  const { summary, stats } = overview;

  return (
    <div className="bg-creme/90 border border-sand rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-burgundy">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <h3 className="font-editorial text-sm font-bold tracking-wider">Thread Summary</h3>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand thread summary' : 'Collapse thread summary'}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sand/70 text-ink text-xs font-medium hover:bg-dusty/70 transition-colors"
        >
          {collapsed ? (
            <>
              Expand <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </>
          ) : (
            <>
              Collapse <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {!collapsed && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-sand/60 rounded-xl px-3 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-burgundy text-xs font-semibold">
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Comments</span>
              </div>
              <p className="font-display text-xl font-bold text-ink">{stats?.total ?? 0}</p>
            </div>

            <div className="bg-sand/60 rounded-xl px-3 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-burgundy text-xs font-semibold">
                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>OP Replies</span>
              </div>
              <p className="font-display text-xl font-bold text-ink">{stats?.opReplies ?? 0}</p>
            </div>

            <div className="bg-sand/60 rounded-xl px-3 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-burgundy text-xs font-semibold">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Voices</span>
              </div>
              <p className="font-display text-xl font-bold text-ink">{stats?.participants ?? 0}</p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-ink/90 leading-relaxed">{summary}</p>
        </>
      )}
    </div>
  );
}
