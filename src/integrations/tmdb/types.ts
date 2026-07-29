/**
 * Tipos parciales de las respuestas de la API de TMDB que consume PlayFinder.
 *
 * Solo se modelan los campos que se usan. Estos tipos son INTERNOS de la capa
 * de integración; el resto de la app trabaja con el modelo de dominio (`Media`).
 */

export interface TmdbPaginated<T> {
  page: number;
  total_pages: number;
  total_results: number;
  results: T[];
}

export interface TmdbMovieResult {
  id: number;
  media_type?: "movie";
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  genre_ids?: number[];
  vote_average: number;
  adult: boolean;
}

export interface TmdbTvResult {
  id: number;
  media_type?: "tv";
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
  genre_ids?: number[];
  vote_average: number;
  adult?: boolean;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbMovieDetail extends Omit<TmdbMovieResult, "genre_ids"> {
  genres: TmdbGenre[];
  runtime: number | null;
  tagline: string | null;
  status: string | null;
}

export interface TmdbTvDetail extends Omit<TmdbTvResult, "genre_ids"> {
  genres: TmdbGenre[];
  episode_run_time: number[];
  number_of_seasons: number | null;
  number_of_episodes: number | null;
  tagline: string | null;
  status: string | null;
}

export interface TmdbProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority: number;
}

export interface TmdbGenreListResponse {
  genres: TmdbGenre[];
}

export interface TmdbWatchProviderListResponse {
  results: TmdbProvider[];
}

export interface TmdbPersonResult {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department?: string;
  known_for?: Array<TmdbMovieResult | TmdbTvResult>;
}

export interface TmdbWatchProviderRegion {
  link?: string;
  flatrate?: TmdbProvider[];
  rent?: TmdbProvider[];
  buy?: TmdbProvider[];
}

export interface TmdbWatchProvidersResponse {
  id: number;
  results: Record<string, TmdbWatchProviderRegion | undefined>;
}
