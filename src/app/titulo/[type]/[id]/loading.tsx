export default function Loading() {
  return (
    <div className="animate-fade-in">
      <div className="skeleton h-72 w-full sm:h-96" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-[240px_1fr]">
          <div className="skeleton aspect-[2/3] w-full rounded-xl" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-2/3 rounded" />
            <div className="skeleton h-4 w-1/3 rounded" />
            <div className="skeleton h-24 w-full rounded" />
            <div className="skeleton h-32 w-full rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
