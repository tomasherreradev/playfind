import Image from "next/image";
import Link from "next/link";
import { MediaRow } from "@/components/media/MediaRow";
import { backdropUrl } from "@/integrations/tmdb/images";
import { getHomeData } from "@/services/media/home-service";
import type { MediaSummary } from "@/types/media";

function FeaturedBanner({ media }: { media: MediaSummary }) {
  const backdrop = backdropUrl(media.backdropPath, "large");
  if (!backdrop) {
    return null;
  }
  return (
    <section className="relative mb-8 overflow-hidden rounded-2xl">
      <div className="relative h-64 w-full sm:h-80">
        <Image src={backdrop} alt={media.title} fill priority className="object-cover" unoptimized />
        <div className="from-background via-background/40 absolute inset-0 bg-gradient-to-t to-transparent" />
        <div className="from-background/80 absolute inset-0 bg-gradient-to-r to-transparent" />
      </div>
      <div className="absolute inset-0 flex items-end p-5 sm:p-8">
        <div className="max-w-xl">
          <span className="bg-primary/90 inline-block rounded-md px-2 py-0.5 text-xs font-bold tracking-wide text-white uppercase">
            Destacado para vos
          </span>
          <h2 className="mt-2 text-2xl font-black tracking-tight drop-shadow-lg sm:text-4xl">
            {media.title}
          </h2>
          <p className="text-foreground/80 mt-2 line-clamp-2 text-sm sm:text-base">
            {media.overview}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <Link
              href={`/titulo/${media.mediaType}/${media.id}`}
              className="bg-primary hover:bg-primary-hover rounded-lg px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-colors"
            >
              Ver detalle
            </Link>
            {media.voteAverage > 0 && (
              <span className="text-gold rounded-lg bg-black/50 px-3 py-2 text-sm font-bold backdrop-blur">
                ★ {media.voteAverage.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export async function HomeContent({ mySlugs }: { mySlugs: string[] }) {
  const home = await getHomeData(mySlugs);

  return (
    <div className="animate-fade-in">
      {home.featured && <FeaturedBanner media={home.featured} />}
      {home.rows.map((row) => (
        <MediaRow key={row.key} title={row.title} items={row.items} mySlugs={mySlugs} />
      ))}
    </div>
  );
}
