/** Placeholders animados (shimmer) para percibir carga instantánea. */

export function PosterSkeleton({ variant = "grid" }: { variant?: "row" | "grid" }) {
  const width = variant === "row" ? "w-36 shrink-0 sm:w-44" : "w-full";
  return <div className={`skeleton aspect-[2/3] rounded-xl ${width}`} />;
}

export function RowSkeleton() {
  return (
    <section className="mb-8">
      <div className="skeleton mb-3 h-6 w-52 rounded" />
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-hidden px-4 sm:-mx-6 sm:px-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <PosterSkeleton key={index} variant="row" />
        ))}
      </div>
    </section>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
      {Array.from({ length: 14 }).map((_, index) => (
        <PosterSkeleton key={index} />
      ))}
    </div>
  );
}

export function BrowseSkeleton() {
  return (
    <div>
      <div className="skeleton mb-8 h-56 w-full rounded-2xl sm:h-72" />
      <RowSkeleton />
      <RowSkeleton />
      <RowSkeleton />
    </div>
  );
}
