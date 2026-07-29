/**
 * Modelo de dominio común para películas y series.
 *
 * PlayFinder usa un único modelo (`Media`) para tratar películas y series de la
 * misma forma en la UI. El campo `mediaType` discrimina el tipo. Este modelo es
 * INDEPENDIENTE de TMDB: los mappers de la capa de integración traducen las
 * respuestas de TMDB a estos tipos, evitando acoplar la app a la API externa.
 */

export type MediaType = "movie" | "tv";

/** Representación resumida (resultados de búsqueda / listados / cards). */
export interface MediaSummary {
  id: number;
  mediaType: MediaType;
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseYear: number | null;
  genreIds: number[];
  voteAverage: number;
}

/** Representación detallada (ficha completa). */
export interface MediaDetail extends MediaSummary {
  genres: Genre[];
  /** Duración en minutos (película) o duración media por episodio (serie). */
  runtimeMinutes: number | null;
  /** Solo series. */
  numberOfSeasons: number | null;
  numberOfEpisodes: number | null;
  tagline: string | null;
  status: string | null;
}

export interface Genre {
  id: number;
  name: string;
}

/** Disponibilidad de un título en una región concreta. */
export interface MediaAvailability {
  mediaId: number;
  mediaType: MediaType;
  region: string;
  /** Incluidas en suscripción (flatrate). */
  flatrate: ProviderAvailability[];
  /** Alquiler. */
  rent: ProviderAvailability[];
  /** Compra. */
  buy: ProviderAvailability[];
  /** Enlace genérico de TMDB a la página de proveedores (JustWatch). */
  tmdbWatchLink: string | null;
}

/** Un proveedor concreto donde está disponible el título. */
export interface ProviderAvailability {
  tmdbProviderId: number;
  name: string;
  logoPath: string | null;
  displayPriority: number;
}

/** Resultado paginado genérico. */
export interface Paginated<T> {
  page: number;
  totalPages: number;
  totalResults: number;
  results: T[];
}

/** Persona (actor/director) con sus títulos más conocidos. */
export interface PersonSummary {
  id: number;
  name: string;
  profilePath: string | null;
  knownForDepartment: string | null;
  knownFor: MediaSummary[];
}
