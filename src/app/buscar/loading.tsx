import { BrowseSkeleton } from "@/components/media/Skeletons";

export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 pt-24 pb-16 sm:px-6">
      <BrowseSkeleton />
    </main>
  );
}
