import type { MediaSummary } from "@/types/media";
import { PosterCard } from "./PosterCard";

interface MediaRowProps {
  title: string;
  items: MediaSummary[];
  mySlugs?: readonly string[];
}

/** Fila horizontal de portadas (carrusel) estilo Netflix/HBO. */
export function MediaRow({ title, items, mySlugs = [] }: MediaRowProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mb-8">
      <h2 className="mb-3 px-1 text-lg font-bold tracking-tight sm:text-xl">{title}</h2>
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 [scroll-snap-type:x_proximity]">
        {items.map((media) => (
          <div key={`${media.mediaType}-${media.id}`} className="[scroll-snap-align:start]">
            <PosterCard media={media} variant="row" mySlugs={mySlugs} />
          </div>
        ))}
      </div>
    </section>
  );
}
