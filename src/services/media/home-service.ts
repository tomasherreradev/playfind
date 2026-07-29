/**
 * Datos para la home de navegación (estilo streaming).
 *
 * Si el usuario tiene plataformas seleccionadas, las filas se arman con
 * `discover` de TMDB filtrado por los IDs de esas plataformas (watch_region=AR,
 * flatrate): así SOLO aparecen títulos que efectivamente puede ver.
 *
 * Sin selección (anónimo o sin elegir), cae a tendencias/populares genéricas.
 */
import "server-only";

import { findEnabledBySlugs } from "@/repositories/streaming-provider-repository";
import { mediaCatalog } from "@/services/media";
import type { MediaSummary } from "@/types/media";

export interface HomeRow {
  key: string;
  title: string;
  items: MediaSummary[];
}

export interface HomeData {
  featured: MediaSummary | null;
  /** true si las filas ya están filtradas por las plataformas del usuario. */
  personalized: boolean;
  rows: HomeRow[];
}

function pickFeatured(...pools: MediaSummary[][]): MediaSummary | null {
  for (const pool of pools) {
    const withBackdrop = pool.find((media) => media.backdropPath && media.overview);
    if (withBackdrop) {
      return withBackdrop;
    }
  }
  for (const pool of pools) {
    if (pool[0]) {
      return pool[0];
    }
  }
  return null;
}

/** Home genérica (sin plataformas seleccionadas): tendencias + populares. */
async function getGenericHome(): Promise<HomeData> {
  const [trending, popularMovies, popularTv] = await Promise.all([
    mediaCatalog.getTrending(),
    mediaCatalog.getPopular("movie"),
    mediaCatalog.getPopular("tv"),
  ]);

  return {
    featured: pickFeatured(trending.results, popularMovies.results),
    personalized: false,
    rows: [
      { key: "trending", title: "Tendencias de la semana", items: trending.results },
      { key: "movies", title: "Películas populares", items: popularMovies.results },
      { key: "series", title: "Series populares", items: popularTv.results },
    ],
  };
}

export async function getHomeData(mySlugs: readonly string[]): Promise<HomeData> {
  if (mySlugs.length === 0) {
    return getGenericHome();
  }

  const providers = await findEnabledBySlugs([...mySlugs]);
  const movieProviders = providers.filter((provider) => provider.tmdbMovieProviderId != null);
  const tvProviders = providers.filter((provider) => provider.tmdbTvProviderId != null);
  const movieIds = movieProviders.map((provider) => provider.tmdbMovieProviderId as number);
  const tvIds = tvProviders.map((provider) => provider.tmdbTvProviderId as number);

  const emptyPage = { page: 1, totalPages: 0, totalResults: 0, results: [] as MediaSummary[] };

  const [combinedMovies, combinedTv, perProviderMovies] = await Promise.all([
    movieIds.length > 0
      ? mediaCatalog.discoverByProviders({ mediaType: "movie", providerIds: movieIds })
      : Promise.resolve(emptyPage),
    tvIds.length > 0
      ? mediaCatalog.discoverByProviders({ mediaType: "tv", providerIds: tvIds })
      : Promise.resolve(emptyPage),
    Promise.all(
      movieProviders.map((provider) =>
        mediaCatalog.discoverByProviders({
          mediaType: "movie",
          providerIds: [provider.tmdbMovieProviderId as number],
        }),
      ),
    ),
  ]);

  const rows: HomeRow[] = [];
  if (combinedMovies.results.length > 0) {
    rows.push({
      key: "my-movies",
      title: "Películas en tus plataformas",
      items: combinedMovies.results,
    });
  }
  if (combinedTv.results.length > 0) {
    rows.push({ key: "my-series", title: "Series en tus plataformas", items: combinedTv.results });
  }
  perProviderMovies.forEach((result, index) => {
    const provider = movieProviders[index];
    if (provider && result.results.length > 0) {
      rows.push({ key: `p-${provider.slug}`, title: `Lo mejor en ${provider.name}`, items: result.results });
    }
  });

  // Si ninguna plataforma seleccionada tiene catálogo mapeable, caemos a genérico.
  if (rows.length === 0) {
    return getGenericHome();
  }

  return {
    featured: pickFeatured(combinedMovies.results, combinedTv.results),
    personalized: true,
    rows,
  };
}
