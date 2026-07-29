/**
 * Listado de proveedores de streaming disponibles en TMDB para una región.
 * Se usa para resolver los IDs reales de proveedores (no se inventan).
 */
import "server-only";

import { CACHE_TTL, DEFAULT_REGION } from "@/config/constants";
import { tmdbFetch } from "./client";
import type { TmdbProvider, TmdbWatchProviderListResponse } from "./types";
import type { MediaType } from "@/types/media";

const MEDIA_PATH: Record<MediaType, "movie" | "tv"> = {
  movie: "movie",
  tv: "tv",
};

/** Devuelve los proveedores que TMDB lista para la región (por defecto AR). */
export async function fetchWatchProviderList(
  mediaType: MediaType,
  region: string = DEFAULT_REGION,
): Promise<TmdbProvider[]> {
  const data = await tmdbFetch<TmdbWatchProviderListResponse>(
    `/watch/providers/${MEDIA_PATH[mediaType]}`,
    {
      params: { watch_region: region },
      revalidate: CACHE_TTL.reference,
      tags: [`tmdb-watch-provider-list-${mediaType}`],
    },
  );
  return data.results;
}
