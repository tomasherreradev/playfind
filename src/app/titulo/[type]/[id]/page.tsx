import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { PlatformBadge } from "@/components/media/PlatformBadge";
import { backdropUrl, posterUrl } from "@/integrations/tmdb/images";
import { NotFoundError } from "@/lib/errors";
import { getTitleAvailability } from "@/services/availability/availability-service";
import { resolveProviderLinks } from "@/services/availability/deep-link";
import { mediaCatalog } from "@/services/media";
import { getSelectedSlugs } from "@/services/user-selection/selection";
import type { KnownPlatform } from "@/types/availability";
import type { MediaType } from "@/types/media";

interface RouteParams {
  type: string;
  id: string;
}

function parseType(value: string): MediaType | null {
  if (value === "movie" || value === "tv") {
    return value;
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { type, id } = await params;
  const mediaType = parseType(type);
  if (!mediaType) {
    return { title: "Título no encontrado" };
  }
  try {
    const detail = await mediaCatalog.getDetail(mediaType, Number.parseInt(id, 10));
    return { title: detail.title, description: detail.overview.slice(0, 160) };
  } catch {
    return { title: "Título" };
  }
}

interface ProviderButtonProps {
  platform: KnownPlatform;
  url: string | null;
  highlighted?: boolean;
}

function ProviderButton({ platform, url, highlighted = false }: ProviderButtonProps) {
  return (
    <a
      href={url ?? "#"}
      target="_blank"
      rel="noopener noreferrer"
      className={[
        "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors",
        highlighted
          ? "border-success/50 bg-success/15 hover:bg-success/25"
          : "border-border bg-surface-2 hover:border-primary/60",
      ].join(" ")}
    >
      <PlatformBadge name={platform.name} logoPath={platform.logoPath} size="md" highlighted={highlighted} />
      Ir a {platform.name}
    </a>
  );
}

export default async function TitleDetailPage({ params }: { params: Promise<RouteParams> }) {
  const { type, id } = await params;
  const mediaType = parseType(type);
  const numericId = Number.parseInt(id, 10);

  if (!mediaType || !Number.isFinite(numericId)) {
    notFound();
  }

  const mySlugs = await getSelectedSlugs();
  const mySet = new Set(mySlugs);

  let detail;
  try {
    detail = await mediaCatalog.getDetail(mediaType, numericId);
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  const availability = await getTitleAvailability(mediaType, numericId).catch(() => ({
    known: [],
    otherFlatrate: [],
    tmdbWatchLink: null,
  }));

  const providerLinks = await resolveProviderLinks(numericId, mediaType, availability.known).catch(
    () => [],
  );

  const mine = availability.known.filter((platform) => mySet.has(platform.slug));
  const others = availability.known.filter((platform) => !mySet.has(platform.slug));
  const backdrop = backdropUrl(detail.backdropPath, "large");
  const poster = posterUrl(detail.posterPath, "large");
  const linkBySlug = new Map(providerLinks.map((link) => [link.slug, link]));

  return (
    <>
      <AppHeader selectedCount={mySlugs.length} />

      <main className="pb-16">
        {/* HERO */}
        <section className="relative">
          {backdrop ? (
            <div className="relative h-[60vh] min-h-[380px] w-full">
              <Image src={backdrop} alt="" fill priority className="object-cover" unoptimized />
              <div className="from-background via-background/70 absolute inset-0 bg-gradient-to-t to-transparent" />
              <div className="from-background/95 absolute inset-0 bg-gradient-to-r to-transparent" />
            </div>
          ) : (
            <div className="hero-glow h-40 w-full" />
          )}

          <div
            className={`mx-auto max-w-5xl px-4 sm:px-6 ${backdrop ? "relative -mt-56 sm:-mt-64" : "pt-6"}`}
          >
            <div className="flex flex-col gap-6 sm:flex-row">
              <div className="border-border bg-surface-2 relative aspect-[2/3] w-36 shrink-0 overflow-hidden rounded-2xl border shadow-2xl sm:w-52">
                {poster ? (
                  <Image src={poster} alt={detail.title} fill className="object-cover" unoptimized />
                ) : (
                  <div className="text-muted flex h-full items-center justify-center p-2 text-center text-xs">
                    {detail.title}
                  </div>
                )}
              </div>

              <div className="flex-1 pt-2 sm:pt-24">
                <h1 className="text-3xl font-black tracking-tight drop-shadow-lg sm:text-4xl">
                  {detail.title}
                </h1>
                {detail.tagline && (
                  <p className="text-muted mt-1 text-sm italic">{detail.tagline}</p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                  <span className="bg-surface-2 rounded-full px-3 py-1">
                    {detail.mediaType === "movie" ? "Película" : "Serie"}
                  </span>
                  {detail.releaseYear && (
                    <span className="bg-surface-2 rounded-full px-3 py-1">{detail.releaseYear}</span>
                  )}
                  {detail.runtimeMinutes && (
                    <span className="bg-surface-2 rounded-full px-3 py-1">
                      {detail.runtimeMinutes} min
                    </span>
                  )}
                  {detail.numberOfSeasons && (
                    <span className="bg-surface-2 rounded-full px-3 py-1">
                      {detail.numberOfSeasons} temporada{detail.numberOfSeasons > 1 ? "s" : ""}
                    </span>
                  )}
                  {detail.voteAverage > 0 && (
                    <span className="text-gold bg-surface-2 rounded-full px-3 py-1 font-bold">
                      ★ {detail.voteAverage.toFixed(1)}
                    </span>
                  )}
                </div>

                {detail.genres.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {detail.genres.map((genre) => (
                      <span
                        key={genre.id}
                        className="border-border text-muted rounded-full border px-2.5 py-0.5 text-xs"
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {detail.overview && (
              <section className="mt-8 max-w-3xl">
                <h2 className="mb-2 text-lg font-bold">Sinopsis</h2>
                <p className="text-foreground/85 text-sm leading-relaxed sm:text-base">
                  {detail.overview}
                </p>
              </section>
            )}

            {/* DÓNDE VERLA */}
            <section className="mt-10">
              <h2 className="mb-4 text-lg font-bold">¿Dónde verla?</h2>

              {availability.known.length === 0 ? (
                <p className="border-border bg-surface text-muted rounded-2xl border p-5 text-sm">
                  No encontramos suscripción para este título en Argentina en las plataformas que
                  seguimos.{" "}
                  {availability.tmdbWatchLink && (
                    <a
                      href={availability.tmdbWatchLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline"
                    >
                      Ver otras opciones
                    </a>
                  )}
                </p>
              ) : (
                <div className="space-y-6">
                  {mySlugs.length > 0 && mine.length === 0 && (
                    <div className="border-warning/40 bg-warning/10 text-warning rounded-2xl border p-4 text-sm">
                      No está en ninguna de tus plataformas. Abajo te mostramos dónde sí está
                      disponible.
                    </div>
                  )}

                  {mine.length > 0 && (
                    <div>
                      <h3 className="text-success mb-3 flex items-center gap-2 text-sm font-bold">
                        <span className="bg-success h-2 w-2 rounded-full" /> En tus plataformas
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {mine.map((platform) => (
                          <ProviderButton
                            key={platform.slug}
                            platform={platform}
                            url={linkBySlug.get(platform.slug)?.url ?? null}
                            highlighted
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {others.length > 0 && (
                    <div>
                      <h3 className="text-muted mb-3 text-sm font-bold">
                        {mySlugs.length > 0 ? "También disponible en" : "Disponible en"}
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {others.map((platform) => (
                          <ProviderButton
                            key={platform.slug}
                            platform={platform}
                            url={linkBySlug.get(platform.slug)?.url ?? null}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {availability.tmdbWatchLink && (
                    <a
                      href={availability.tmdbWatchLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted hover:text-foreground inline-block text-xs underline"
                    >
                      Ver todas las opciones (alquiler/compra) →
                    </a>
                  )}
                </div>
              )}
            </section>

            <div className="mt-10">
              <Link href="/buscar" className="text-muted hover:text-foreground text-sm">
                ← Volver a explorar
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
