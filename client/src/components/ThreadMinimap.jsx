import { GitBranch } from 'lucide-react';

export default function ThreadMinimap({ branches = [], onJumpToBranch }) {
  if (!branches || branches.length === 0) return null;

  const maxReplies = Math.max(1, ...branches.map((b) => b.replyCount || 0));

  return (
    <div className="bg-creme/90 border border-sand rounded-2xl p-4 space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-burgundy">
          <GitBranch className="w-4 h-4" aria-hidden="true" />
          <h3 className="font-editorial text-sm font-bold tracking-wider">Thread Minimap</h3>
        </div>
        <span className="text-[11px] text-ink/70">Click a branch to jump</span>
      </div>

      <div className="space-y-2">
        {branches.map((branch) => {
          const widthPct = Math.max(18, Math.round(((branch.replyCount + 1) / (maxReplies + 1)) * 100));
          return (
            <button
              key={branch.commentId}
              type="button"
              onClick={() => onJumpToBranch(branch.commentId)}
              className="w-full text-left group rounded-xl p-2 hover:bg-dusty/45 transition-colors border border-transparent hover:border-dusty"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-burgundy">u/{branch.author}</span>
                <span className="text-[11px] text-ink/75">
                  {branch.replyCount} {branch.replyCount === 1 ? 'reply' : 'replies'} • {branch.score} pts
                </span>
              </div>
              <div className="w-full h-2.5 bg-sand/80 rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-burgundy group-hover:bg-burgundy/85 rounded-full transition-all"
                  style={{ width: `${widthPct}%` }}
                />
              </div>
              <p className="text-xs text-ink/80 truncate">{branch.preview}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
