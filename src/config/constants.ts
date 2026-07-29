/**
 * Constantes globales de PlayFinder.
 */

export const APP_NAME = "PlayFinder" as const;

export const APP_DESCRIPTION =
  "Descubrí en qué plataformas de streaming podés ver tus películas y series favoritas en Argentina." as const;

/** Región inicial (única en el MVP). */
export const DEFAULT_REGION = "AR" as const;

/** Idioma solicitado a TMDB. */
export const DEFAULT_LANGUAGE = "es-AR" as const;

/** Nunca incluir contenido adulto. */
export const INCLUDE_ADULT = false as const;

/** Tiempos de caché (en segundos) para las distintas consultas a TMDB. */
export const CACHE_TTL = {
  /** Búsquedas: cambian seguido, TTL corto. */
  search: 60 * 10, // 10 min
  /** Detalle de un título: relativamente estable. */
  detail: 60 * 60 * 12, // 12 h
  /** Disponibilidad por plataforma: puede cambiar; TTL medio. */
  availability: 60 * 60 * 6, // 6 h
  /** Listas de géneros y proveedores: muy estables. */
  reference: 60 * 60 * 24, // 24 h
} as const;
