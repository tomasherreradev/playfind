/**
 * Implementación de `MediaCatalogProvider` basada en TMDB.
 *
 * NOTA (estado de esta etapa): la app todavía NO consume este provider desde la
 * UI. Se incluye como base funcional de la capa de integración. La búsqueda, la
 * ficha y la disponibilidad se conectarán a la interfaz en etapas posteriores
 * (ver docs/development-plan.md).
 */
import "server-only";

import { CACHE_TTL, DEFAULT_REGION } from "@/config/constants";
import { NotFoundError } from "@/lib/errors";
import type {
  MediaCatalogProvider,
  DiscoverByGenreParams,
  DiscoverByProvidersParams,
  SearchParams,
} from "@/services/media/media-provider";
import type {
  Genre,
  MediaAvailability,
  MediaDetail,
  MediaSummary,
  MediaType,
  Paginated,
  PersonSummary,
} from "@/types/media";
import { tmdbFetch } from "./client";
import {
  mapAvailability,
  mapGenre,
  mapMovieDetail,
  mapMovieSummary,
  mapPersonSummary,
  mapTvDetail,
  mapTvSummary,
} from "./mappers";
import type {
  TmdbGenreListResponse,
  TmdbMovieDetail,
  TmdbMovieResult,
  TmdbPaginated,
  TmdbPersonResult,
  TmdbTvDetail,
  TmdbTvResult,
  TmdbWatchProvidersResponse,
} from "./types";

type TmdbMultiResult =
  (TmdbMovieResult & { media_type: "movie" }) | (TmdbTvResult & { media_type: "tv" });

function isSupported(result: { media_type?: string }): result is TmdbMultiResult {
  return result.media_type === "movie" || result.media_type === "tv";
}

export class TmdbMediaProvider implements MediaCatalogProvider {
  async search({ query, page = 1 }: SearchParams): Promise<Paginated<MediaSummary>> {
    const data = await tmdbFetch<TmdbPaginated<TmdbMultiResult>>("/search/multi", {
      params: { query, page },
      revalidate: CACHE_TTL.search,
      tags: ["tmdb-search"],
    });

    const results: MediaSummary[] = data.results
      .filter(isSupported)
      .map((result) =>
        result.media_type === "movie" ? mapMovieSummary(result) : mapTvSummary(result),
      );

    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results,
      results,
    };
  }

  async discoverByGenre({
    mediaType,
    genreId,
    page = 1,
  }: DiscoverByGenreParams): Promise<Paginated<MediaSummary>> {
    const data = await tmdbFetch<TmdbPaginated<TmdbMovieResult | TmdbTvResult>>(
      `/discover/${mediaType}`,
      {
        params: { with_genres: genreId, page, sort_by: "popularity.desc" },
        revalidate: CACHE_TTL.search,
        tags: [`tmdb-discover-${mediaType}`],
      },
    );

    const results: MediaSummary[] = data.results.map((result) =>
      mediaType === "movie"
        ? mapMovieSummary(result as TmdbMovieResult)
        : mapTvSummary(result as TmdbTvResult),
    );

    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results,
      results,
    };
  }

  async discoverByProviders({
    mediaType,
    providerIds,
    page = 1,
  }: DiscoverByProvidersParams): Promise<Paginated<MediaSummary>> {
    if (providerIds.length === 0) {
      return { page: 1, totalPages: 0, totalResults: 0, results: [] };
    }

    const data = await tmdbFetch<TmdbPaginated<TmdbMovieResult | TmdbTvResult>>(
      `/discover/${mediaType}`,
      {
        params: {
          with_watch_providers: providerIds.join("|"),
          watch_region: DEFAULT_REGION,
          with_watch_monetization_types: "flatrate",
          sort_by: "popularity.desc",
          page,
        },
        revalidate: CACHE_TTL.search,
        tags: [`tmdb-discover-providers-${mediaType}`],
      },
    );

    const results: MediaSummary[] = data.results.map((result) =>
      mediaType === "movie"
        ? mapMovieSummary(result as TmdbMovieResult)
        : mapTvSummary(result as TmdbTvResult),
    );

    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results,
      results,
    };
  }

  async getDetail(mediaType: MediaType, id: number): Promise<MediaDetail> {
    if (mediaType === "movie") {
      const data = await tmdbFetch<TmdbMovieDetail>(`/movie/${id}`, {
        revalidate: CACHE_TTL.detail,
        tags: [`tmdb-movie-${id}`],
      });
      return mapMovieDetail(data);
    }
    const data = await tmdbFetch<TmdbTvDetail>(`/tv/${id}`, {
      revalidate: CACHE_TTL.detail,
      tags: [`tmdb-tv-${id}`],
    });
    return mapTvDetail(data);
  }

  async getAvailability(
    mediaType: MediaType,
    id: number,
    region: string,
  ): Promise<MediaAvailability> {
    const data = await tmdbFetch<TmdbWatchProvidersResponse>(
      `/${mediaType}/${id}/watch/providers`,
      {
        revalidate: CACHE_TTL.availability,
        tags: [`tmdb-availability-${mediaType}-${id}`],
      },
    );

    if (!data.results) {
      throw new NotFoundError("No hay datos de disponibilidad para este título.");
    }

    return mapAvailability(id, mediaType, region, data.results[region]);
  }

  async getGenres(mediaType: MediaType): Promise<Genre[]> {
    const data = await tmdbFetch<TmdbGenreListResponse>(`/genre/${mediaType}/list`, {
      revalidate: CACHE_TTL.reference,
      tags: [`tmdb-genres-${mediaType}`],
    });
    return data.genres.map(mapGenre);
  }

  async searchPeople(query: string, page = 1): Promise<Paginated<PersonSummary>> {
    const data = await tmdbFetch<TmdbPaginated<TmdbPersonResult>>("/search/person", {
      params: { query, page },
      revalidate: CACHE_TTL.search,
      tags: ["tmdb-search-person"],
    });

    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results,
      results: data.results.map(mapPersonSummary),
    };
  }

  async getTrending(page = 1): Promise<Paginated<MediaSummary>> {
    const data = await tmdbFetch<TmdbPaginated<TmdbMultiResult>>("/trending/all/week", {
      params: { page },
      revalidate: CACHE_TTL.search,
      tags: ["tmdb-trending"],
    });

    const results: MediaSummary[] = data.results
      .filter(isSupported)
      .map((result) =>
        result.media_type === "movie" ? mapMovieSummary(result) : mapTvSummary(result),
      );

    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results,
      results,
    };
  }

  async getPopular(mediaType: MediaType, page = 1): Promise<Paginated<MediaSummary>> {
    const data = await tmdbFetch<TmdbPaginated<TmdbMovieResult | TmdbTvResult>>(
      `/${mediaType}/popular`,
      {
        params: { page },
        revalidate: CACHE_TTL.search,
        tags: [`tmdb-popular-${mediaType}`],
      },
    );

    const results: MediaSummary[] = data.results.map((result) =>
      mediaType === "movie"
        ? mapMovieSummary(result as TmdbMovieResult)
        : mapTvSummary(result as TmdbTvResult),
    );

    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results,
      results,
    };
  }
}
