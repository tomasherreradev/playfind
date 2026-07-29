import Link from "next/link";
import { PosterCard } from "@/components/media/PosterCard";
import { profileUrl } from "@/integrations/tmdb/images";
import { toSafeMessage } from "@/lib/redact";
import { runSearch, type SearchMode } from "@/services/media/search-service";
import type { MediaType } from "@/types/media";

interface SearchResultsProps {
  mode: SearchMode;
  q: string;
  mediaType: MediaType;
  genreId: number | null;
  page: number;
  mySlugs: string[];
  onlyMine: boolean;
  includeAll: boolean;
}

export async function SearchResults({
  mode,
  q,
  mediaType,
  genreId,
  page,
  mySlugs,
  onlyMine,
  includeAll,
}: SearchResultsProps) {
  let outcome;
  try {
    outcome = await runSearch({ mode, query: q, mediaType, genreId, page, mySlugs, onlyMine });
  } catch (error) {
    return (
      <div className="border-danger/40 bg-danger/10 text-danger rounded-xl border p-4 text-sm">
        No se pudo completar la búsqueda: {toSafeMessage(error)}
      </div>
    );
  }

  const buildPageHref = (targetPage: number): string => {
    const usp = new URLSearchParams();
    if (q) usp.set("q", q);
    usp.set("mode", mode === "actor" ? "actor" : "name");
    usp.set("type", mediaType);
    if (genreId != null && !Number.isNaN(genreId)) usp.set("genre", String(genreId));
    if (includeAll) usp.set("all", "1");
    usp.set("page", String(targetPage));
    return `/buscar?${usp.toString()}`;
  };

  return (
    <div className="animate-fade-in">
      {outcome.person && (
        <div className="border-border bg-surface mb-6 flex items-center gap-3 rounded-xl border p-4">
          {profileUrl(outcome.person.profilePath) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profileUrl(outcome.person.profilePath) ?? undefined}
              alt={outcome.person.name}
              className="h-14 w-14 rounded-full object-cover"
            />
          )}
          <div>
            <p className="font-semibold">{outcome.person.name}</p>
            <p className="text-muted text-xs">
              {outcome.person.knownForDepartment ?? "Reparto"} · títulos destacados
            </p>
          </div>
        </div>
      )}

      <p className="text-muted mb-4 text-sm">
        {outcome.items.length > 0
          ? `${outcome.items.length} resultado(s)`
          : onlyMine
            ? "Ningún resultado está en tus plataformas."
            : "Sin resultados para esta búsqueda."}
        {onlyMine && " · mostrando solo tus plataformas"}
      </p>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
        {outcome.items.map((item) => (
          <PosterCard
            key={`${item.media.mediaType}-${item.media.id}`}
            media={item.media}
            known={item.known}
            inMyPlatforms={item.inMyPlatforms}
            hasSelection={mySlugs.length > 0}
            mySlugs={mySlugs}
          />
        ))}
      </div>

      {mode !== "actor" && outcome.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3 text-sm">
          {page > 1 && (
            <Link
              href={buildPageHref(page - 1)}
              className="border-border bg-surface hover:border-primary/50 rounded-lg border px-4 py-2"
            >
              ← Anterior
            </Link>
          )}
          <span className="text-muted">
            Página {page} de {Math.min(outcome.totalPages, 500)}
          </span>
          {page < outcome.totalPages && (
            <Link
              href={buildPageHref(page + 1)}
              className="border-border bg-surface hover:border-primary/50 rounded-lg border px-4 py-2"
            >
              Siguiente →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
