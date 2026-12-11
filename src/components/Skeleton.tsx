export function SkeletonBox({ className = '' }: { className?: string }) {
  return <div className={`skeleton-shimmer rounded-md ${className}`} />;
}

export function EventCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <SkeletonBox className="h-5 w-24 rounded-full" />
          <SkeletonBox className="h-4 w-20" />
        </div>
        <SkeletonBox className="mt-3 h-6 w-4/5" />
        <SkeletonBox className="mt-2 h-4 w-full" />
        <SkeletonBox className="mt-1.5 h-4 w-2/3" />
      </div>
      <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
        <SkeletonBox className="h-4 w-1/2" />
        <SkeletonBox className="h-4 w-2/3" />
        <div className="mt-3 flex items-center justify-between pt-1">
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-8 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
        <SkeletonBox className="h-4 w-48" />
      </div>
      <div className="divide-y divide-slate-100 p-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-3">
            <SkeletonBox className="h-4 w-1/3" />
            <SkeletonBox className="h-4 w-1/5" />
            <SkeletonBox className="h-4 w-1/6" />
            <SkeletonBox className="h-7 w-20 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <SkeletonBox className="h-8 w-64" />
      <SkeletonBox className="mt-2 h-4 w-96" />
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <EventCardSkeleton />
        <EventCardSkeleton />
        <EventCardSkeleton />
      </div>
    </div>
  );
}
