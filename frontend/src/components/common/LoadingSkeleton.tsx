export function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 animate-pulse">
      <div className="aspect-square w-full rounded-lg bg-slate-100 mb-4" />
      <div className="h-3 w-16 rounded bg-slate-200 mb-2" />
      <div className="h-4 w-full rounded bg-slate-200 mb-1.5" />
      <div className="h-4 w-3/4 rounded bg-slate-200 mb-3" />
      <div className="space-y-1.5 mb-4">
        <div className="h-2.5 w-5/6 rounded bg-slate-100" />
        <div className="h-2.5 w-4/6 rounded bg-slate-100" />
        <div className="h-2.5 w-3/4 rounded bg-slate-100" />
      </div>
      <div className="h-6 w-28 rounded bg-slate-200 mb-3" />
      <div className="h-9 w-full rounded-lg bg-slate-100" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}
