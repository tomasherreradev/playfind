/**
 * Capa de abstracción del catálogo de medios.
 *
 * Esta interfaz desacopla la aplicación de TMDB. La app depende de
 * `MediaCatalogProvider`, no de TMDB directamente. Si en el futuro se agrega
 * otra fuente de datos, solo hace falta otra implementación de esta interfaz.
 */
import type {
  Genre,
  MediaAvailability,
  MediaDetail,
  MediaSummary,
  MediaType,
  Paginated,
  PersonSummary,
} from "@/types/media";

export interface SearchParams {
  query: string;
  page?: number;
}

export interface DiscoverByGenreParams {
  mediaType: MediaType;
  genreId: number;
  page?: number;
}

export interface DiscoverByProvidersParams {
  mediaType: MediaType;
  /** IDs de proveedores de TMDB (se combinan con OR). */
  providerIds: number[];
  page?: number;
}

export interface MediaCatalogProvider {
  /** Búsqueda multi (películas + series) por texto. */
  search(params: SearchParams): Promise<Paginated<MediaSummary>>;

  /** Explorar por género. */
  discoverByGenre(params: DiscoverByGenreParams): Promise<Paginated<MediaSummary>>;

  /** Explorar títulos disponibles (flatrate) en un conjunto de proveedores (AR). */
  discoverByProviders(params: DiscoverByProvidersParams): Promise<Paginated<MediaSummary>>;

  /** Detalle de un título. */
  getDetail(mediaType: MediaType, id: number): Promise<MediaDetail>;

  /** Disponibilidad por plataforma en una región. */
  getAvailability(mediaType: MediaType, id: number, region: string): Promise<MediaAvailability>;

  /** Lista de géneros oficiales para un tipo de contenido. */
  getGenres(mediaType: MediaType): Promise<Genre[]>;

  /** Búsqueda de personas (actores/directores) por nombre. */
  searchPeople(query: string, page?: number): Promise<Paginated<PersonSummary>>;

  /** Tendencias de la semana (películas + series). */
  getTrending(page?: number): Promise<Paginated<MediaSummary>>;

  /** Contenido popular por tipo. */
  getPopular(mediaType: MediaType, page?: number): Promise<Paginated<MediaSummary>>;
}
