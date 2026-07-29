/**
 * Mappers TMDB -> modelo de dominio.
 *
 * Funciones PURAS (sin side-effects, sin red): fáciles de testear. Aíslan la
 * forma de las respuestas de TMDB del resto de la aplicación.
 */
import type {
  Genre,
  MediaAvailability,
  MediaDetail,
  MediaSummary,
  MediaType,
  ProviderAvailability,
} from "@/types/media";
import type { PersonSummary } from "@/types/media";
import type {
  TmdbGenre,
  TmdbMovieDetail,
  TmdbMovieResult,
  TmdbPersonResult,
  TmdbProvider,
  TmdbTvDetail,
  TmdbTvResult,
  TmdbWatchProviderRegion,
} from "./types";

/** Extrae el año (YYYY) de una fecha "YYYY-MM-DD" de TMDB. */
export function parseYear(date: string | undefined): number | null {
  if (!date) {
    return null;
  }
  const year = Number.parseInt(date.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}

export function mapGenre(genre: TmdbGenre): Genre {
  return { id: genre.id, name: genre.name };
}

export function mapMovieSummary(movie: TmdbMovieResult): MediaSummary {
  return {
    id: movie.id,
    mediaType: "movie",
    title: movie.title,
    originalTitle: movie.original_title,
    overview: movie.overview,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    releaseYear: parseYear(movie.release_date),
    genreIds: movie.genre_ids ?? [],
    voteAverage: movie.vote_average,
  };
}

export function mapTvSummary(tv: TmdbTvResult): MediaSummary {
  return {
    id: tv.id,
    mediaType: "tv",
    title: tv.name,
    originalTitle: tv.original_name,
    overview: tv.overview,
    posterPath: tv.poster_path,
    backdropPath: tv.backdrop_path,
    releaseYear: parseYear(tv.first_air_date),
    genreIds: tv.genre_ids ?? [],
    voteAverage: tv.vote_average,
  };
}

export function mapMovieDetail(movie: TmdbMovieDetail): MediaDetail {
  return {
    id: movie.id,
    mediaType: "movie",
    title: movie.title,
    originalTitle: movie.original_title,
    overview: movie.overview,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    releaseYear: parseYear(movie.release_date),
    genreIds: movie.genres.map((g) => g.id),
    genres: movie.genres.map(mapGenre),
    voteAverage: movie.vote_average,
    runtimeMinutes: movie.runtime,
    numberOfSeasons: null,
    numberOfEpisodes: null,
    tagline: movie.tagline,
    status: movie.status,
  };
}

export function mapTvDetail(tv: TmdbTvDetail): MediaDetail {
  const averageRuntime = tv.episode_run_time.length > 0 ? (tv.episode_run_time[0] ?? null) : null;
  return {
    id: tv.id,
    mediaType: "tv",
    title: tv.name,
    originalTitle: tv.original_name,
    overview: tv.overview,
    posterPath: tv.poster_path,
    backdropPath: tv.backdrop_path,
    releaseYear: parseYear(tv.first_air_date),
    genreIds: tv.genres.map((g) => g.id),
    genres: tv.genres.map(mapGenre),
    voteAverage: tv.vote_average,
    runtimeMinutes: averageRuntime,
    numberOfSeasons: tv.number_of_seasons,
    numberOfEpisodes: tv.number_of_episodes,
    tagline: tv.tagline,
    status: tv.status,
  };
}

export function mapPersonSummary(person: TmdbPersonResult): PersonSummary {
  const knownFor: MediaSummary[] = (person.known_for ?? [])
    .filter((item): item is TmdbMovieResult | TmdbTvResult => {
      const mediaType = (item as { media_type?: string }).media_type;
      return mediaType === "movie" || mediaType === "tv";
    })
    .map((item) =>
      (item as { media_type?: string }).media_type === "movie"
        ? mapMovieSummary(item as TmdbMovieResult)
        : mapTvSummary(item as TmdbTvResult),
    );

  return {
    id: person.id,
    name: person.name,
    profilePath: person.profile_path,
    knownForDepartment: person.known_for_department ?? null,
    knownFor,
  };
}

function mapProvider(provider: TmdbProvider): ProviderAvailability {
  return {
    tmdbProviderId: provider.provider_id,
    name: provider.provider_name,
    logoPath: provider.logo_path,
    displayPriority: provider.display_priority,
  };
}

/**
 * Mapea la disponibilidad de una región concreta al modelo de dominio.
 * Si la región no existe en la respuesta, devuelve listas vacías.
 */
export function mapAvailability(
  mediaId: number,
  mediaType: MediaType,
  region: string,
  regionData: TmdbWatchProviderRegion | undefined,
): MediaAvailability {
  return {
    mediaId,
    mediaType,
    region,
    flatrate: (regionData?.flatrate ?? []).map(mapProvider),
    rent: (regionData?.rent ?? []).map(mapProvider),
    buy: (regionData?.buy ?? []).map(mapProvider),
    tmdbWatchLink: regionData?.link ?? null,
  };
}
