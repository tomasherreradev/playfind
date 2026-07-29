/**
 * Construcción de URLs de imágenes de TMDB.
 *
 * Estrategia de portadas (ver docs/architecture.md):
 *   - Se sirven directamente desde `image.tmdb.org` vía next/image.
 *   - Se eligen tamaños discretos según el contexto (card, ficha, hero).
 *   - Ante `poster_path === null` la UI muestra un placeholder.
 */

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const POSTER_SIZES = {
  small: "w185",
  card: "w342",
  large: "w500",
  original: "original",
} as const;

export const BACKDROP_SIZES = {
  small: "w300",
  medium: "w780",
  large: "w1280",
  original: "original",
} as const;

export type PosterSize = keyof typeof POSTER_SIZES;
export type BackdropSize = keyof typeof BACKDROP_SIZES;

/** URL de una portada, o null si no hay imagen. */
export function posterUrl(path: string | null, size: PosterSize = "card"): string | null {
  if (!path) {
    return null;
  }
  return `${TMDB_IMAGE_BASE}/${POSTER_SIZES[size]}${path}`;
}

/** URL de un backdrop, o null si no hay imagen. */
export function backdropUrl(path: string | null, size: BackdropSize = "large"): string | null {
  if (!path) {
    return null;
  }
  return `${TMDB_IMAGE_BASE}/${BACKDROP_SIZES[size]}${path}`;
}

/** URL del logo de un proveedor (tamaño chico), o null. */
export function providerLogoUrl(path: string | null): string | null {
  if (!path) {
    return null;
  }
  return `${TMDB_IMAGE_BASE}/w92${path}`;
}

/** URL de la foto de una persona (tamaño chico), o null. */
export function profileUrl(path: string | null): string | null {
  if (!path) {
    return null;
  }
  return `${TMDB_IMAGE_BASE}/w185${path}`;
}
