import ThreadSummaryCard from './ThreadSummaryCard';
import CommentFilterBar from './CommentFilterBar';
import ThreadMinimap from './ThreadMinimap';

export default function ThreadOverviewPanel({
  overview,
  commentFilter,
  onFilterChange,
  onJumpToBranch,
}) {
  return (
    <section
      aria-label="Thread overview panel"
      className="bg-sand/75 border border-sand rounded-2xl p-4 sm:p-5 shadow-soft space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-lg font-bold text-burgundy">Thread Overview</h2>
          <p className="text-xs text-ink/75">
            Explore key viewpoints, filter voices, or jump directly to active branches.
          </p>
        </div>
        <CommentFilterBar activeFilter={commentFilter} onChange={onFilterChange} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ThreadSummaryCard overview={overview} />
        <ThreadMinimap branches={overview?.branches || []} onJumpToBranch={onJumpToBranch} />
      </div>
    </section>
  );
}
