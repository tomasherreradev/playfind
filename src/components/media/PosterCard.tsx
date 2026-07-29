import Image from "next/image";
import Link from "next/link";
import { posterUrl } from "@/integrations/tmdb/images";
import type { KnownPlatform } from "@/types/availability";
import type { MediaSummary } from "@/types/media";
import { PlatformBadge } from "./PlatformBadge";

interface PosterCardProps {
  media: MediaSummary;
  known?: KnownPlatform[];
  inMyPlatforms?: boolean;
  hasSelection?: boolean;
  mySlugs?: readonly string[];
  variant?: "row" | "grid";
}

/** Tarjeta de portada estilo streaming, con overlay al pasar el mouse. */
export function PosterCard({
  media,
  known = [],
  inMyPlatforms = false,
  hasSelection = false,
  mySlugs = [],
  variant = "grid",
}: PosterCardProps) {
  const poster = posterUrl(media.posterPath, "card");
  const mySet = new Set(mySlugs);
  const widthClass = variant === "row" ? "w-36 shrink-0 sm:w-44" : "w-full";

  return (
    <Link
      href={`/titulo/${media.mediaType}/${media.id}`}
      className={`group relative block ${widthClass}`}
    >
      <div className="bg-surface-2 relative aspect-[2/3] w-full overflow-hidden rounded-xl ring-1 ring-white/5 transition-all duration-300 group-hover:z-10 group-hover:ring-2 group-hover:ring-primary/70 group-hover:shadow-2xl group-hover:shadow-black/70">
        {poster ? (
          <Image
            src={poster}
            alt={media.title}
            fill
            sizes="(max-width: 640px) 40vw, 200px"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            unoptimized
          />
        ) : (
          <div className="text-muted flex h-full items-center justify-center p-3 text-center text-xs">
            {media.title}
          </div>
        )}

        {media.voteAverage > 0 && (
          <span className="text-gold absolute top-1.5 right-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold backdrop-blur">
            ★ {media.voteAverage.toFixed(1)}
          </span>
        )}

        {hasSelection && inMyPlatforms && (
          <span className="bg-success absolute top-1.5 left-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-black">
            ✓ Tuya
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-2.5 pt-10 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <p className="line-clamp-2 text-xs font-semibold">{media.title}</p>
          <div className="text-muted mt-1 flex items-center gap-2 text-[11px]">
            <span>{media.releaseYear ?? "—"}</span>
            <span className="rounded bg-white/10 px-1">
              {media.mediaType === "movie" ? "Película" : "Serie"}
            </span>
          </div>
          {known.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {known.slice(0, 3).map((platform) => (
                <PlatformBadge
                  key={platform.slug}
                  name={platform.name}
                  logoPath={platform.logoPath}
                  highlighted={mySet.has(platform.slug)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
