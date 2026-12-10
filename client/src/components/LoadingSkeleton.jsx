export default function LoadingSkeleton({ count = 4, variant = 'post' }) {
  if (variant === 'detail') {
    return (
      <div className="bg-sand/60 border border-sand rounded-2xl p-6 animate-pulse space-y-4">
        <div className="h-4 w-40 bg-dusty/40 rounded-full" />
        <div className="h-7 w-3/4 bg-dusty/50 rounded-xl" />
        <div className="h-24 w-full bg-dusty/35 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-sand/60 border border-sand rounded-2xl p-5 animate-pulse space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="h-3.5 w-24 bg-dusty/45 rounded-full" />
            <div className="h-3.5 w-20 bg-dusty/35 rounded-full" />
          </div>
          <div className="h-5 w-4/5 bg-dusty/50 rounded-lg" />
          <div className="h-4 w-full bg-dusty/30 rounded-lg" />
          <div className="flex gap-3 pt-1">
            <div className="h-6 w-16 bg-dusty/40 rounded-full" />
            <div className="h-6 w-20 bg-dusty/40 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
