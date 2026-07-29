/**
 * Cliente HTTP de bajo nivel para TMDB.
 *
 * REGLAS:
 *   - Este módulo es `server-only`: nunca debe incluirse en el bundle cliente.
 *   - El token de TMDB (Read Access Token v4) va en el header Authorization y
 *     NUNCA se expone al navegador.
 *   - Se aplican por defecto: región AR, idioma es-AR, sin contenido adulto.
 *   - El caché se controla vía la opción `revalidate` de fetch de Next.js.
 */
import "server-only";

import { CACHE_TTL, DEFAULT_LANGUAGE, DEFAULT_REGION, INCLUDE_ADULT } from "@/config/constants";
import { env } from "@/config/env";
import { TmdbError } from "@/lib/errors";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export interface TmdbRequestOptions {
  /** Parámetros de query adicionales. */
  params?: Record<string, string | number | boolean | undefined>;
  /** Segundos de revalidación para el caché de Next.js. */
  revalidate?: number;
  /** Tags de caché para invalidación selectiva. */
  tags?: string[];
}

/**
 * Realiza una petición GET tipada a TMDB.
 * `T` es la forma esperada de la respuesta (ver ./types.ts).
 */
export async function tmdbFetch<T>(path: string, options: TmdbRequestOptions = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${path}`);

  // Parámetros por defecto de la región/idioma del MVP.
  url.searchParams.set("language", DEFAULT_LANGUAGE);
  url.searchParams.set("region", DEFAULT_REGION);
  url.searchParams.set("include_adult", String(INCLUDE_ADULT));

  for (const [key, value] of Object.entries(options.params ?? {})) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${env.TMDB_ACCESS_TOKEN}`,
        Accept: "application/json",
      },
      next: {
        revalidate: options.revalidate ?? CACHE_TTL.detail,
        tags: options.tags,
      },
    });
  } catch (cause) {
    throw new TmdbError("No se pudo contactar a TMDB.", { cause });
  }

  if (!response.ok) {
    // No se incluye el cuerpo crudo para evitar filtrar detalles sensibles.
    throw new TmdbError(`TMDB respondió con estado ${response.status}.`, {
      status: response.status === 404 ? 404 : 502,
    });
  }

  return (await response.json()) as T;
}
