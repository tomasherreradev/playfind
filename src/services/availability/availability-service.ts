/**
 * Servicio de disponibilidad: consulta TMDB y mapea los proveedores a NUESTRAS
 * plataformas gestionadas, resolviendo también qué plataformas pertenecen a la
 * selección del usuario.
 */
import "server-only";

import { DEFAULT_REGION } from "@/config/constants";
import { findAllEnabled } from "@/repositories/streaming-provider-repository";
import { mediaCatalog } from "@/services/media";
import type { KnownPlatform, SearchResultItem, TitleAvailability } from "@/types/availability";
import type { MediaSummary, MediaType, ProviderAvailability } from "@/types/media";

type ProviderRow = Awaited<ReturnType<typeof findAllEnabled>>[number];

/** Mapa tmdbProviderId -> plataforma gestionada, por tipo de contenido. */
interface ProviderMaps {
  movie: Map<number, ProviderRow>;
  tv: Map<number, ProviderRow>;
}

async function buildProviderMaps(): Promise<ProviderMaps> {
  const providers = await findAllEnabled();
  const movie = new Map<number, ProviderRow>();
  const tv = new Map<number, ProviderRow>();
  for (const provider of providers) {
    if (provider.tmdbMovieProviderId != null) {
      movie.set(provider.tmdbMovieProviderId, provider);
    }
    if (provider.tmdbTvProviderId != null) {
      tv.set(provider.tmdbTvProviderId, provider);
    }
  }
  return { movie, tv };
}

function toKnownPlatform(provider: ProviderRow, tmdbProviderId: number): KnownPlatform {
  return {
    slug: provider.slug,
    name: provider.name,
    logoPath: provider.logoPath,
    websiteUrl: provider.websiteUrl,
    tmdbProviderId,
  };
}

function splitFlatrate(
  flatrate: ProviderAvailability[],
  map: Map<number, ProviderRow>,
): { known: KnownPlatform[]; other: ProviderAvailability[] } {
  const known: KnownPlatform[] = [];
  const other: ProviderAvailability[] = [];
  for (const provider of flatrate) {
    const match = map.get(provider.tmdbProviderId);
    if (match) {
      known.push(toKnownPlatform(match, provider.tmdbProviderId));
    } else {
      other.push(provider);
    }
  }
  return { known, other };
}

/** Disponibilidad de un único título mapeada a nuestras plataformas. */
export async function getTitleAvailability(
  mediaType: MediaType,
  id: number,
): Promise<TitleAvailability> {
  const [availability, maps] = await Promise.all([
    mediaCatalog.getAvailability(mediaType, id, DEFAULT_REGION),
    buildProviderMaps(),
  ]);

  const { known, other } = splitFlatrate(availability.flatrate, maps[mediaType]);
  return { known, otherFlatrate: other, tmdbWatchLink: availability.tmdbWatchLink };
}

/**
 * Adjunta disponibilidad a una lista de resultados de búsqueda y calcula si cada
 * título está en las plataformas seleccionadas por el usuario.
 */
export async function attachAvailability(
  items: MediaSummary[],
  mySlugs: readonly string[],
): Promise<SearchResultItem[]> {
  const maps = await buildProviderMaps();
  const mySet = new Set(mySlugs);

  return Promise.all(
    items.map(async (media): Promise<SearchResultItem> => {
      try {
        const availability = await mediaCatalog.getAvailability(
          media.mediaType,
          media.id,
          DEFAULT_REGION,
        );
        const { known } = splitFlatrate(availability.flatrate, maps[media.mediaType]);
        const inMyPlatforms = known.some((platform) => mySet.has(platform.slug));
        return { media, known, inMyPlatforms, tmdbWatchLink: availability.tmdbWatchLink };
      } catch {
        return { media, known: [], inMyPlatforms: false, tmdbWatchLink: null };
      }
    }),
  );
}
