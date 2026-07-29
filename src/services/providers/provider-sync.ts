/**
 * Sincronización de IDs de proveedores con TMDB (región AR).
 *
 * Matchea las plataformas internas con la lista de proveedores de TMDB por
 * NOMBRE NORMALIZADO (nombre + aliases). NO inventa IDs: si no hay match, el
 * proveedor queda como UNAVAILABLE y sin IDs.
 */
import "server-only";

import { DEFAULT_REGION } from "@/config/constants";
import { fetchWatchProviderList } from "@/integrations/tmdb/watch-providers";
import type { TmdbProvider } from "@/integrations/tmdb/types";
import { normalizeProviderName } from "@/lib/normalize";
import { prisma } from "@/server/db/prisma";

export interface ProviderSyncResult {
  slug: string;
  name: string;
  tmdbMovieProviderId: number | null;
  tmdbTvProviderId: number | null;
  matched: boolean;
}

/** Indexa los proveedores de TMDB por nombre normalizado. */
function indexByNormalizedName(providers: TmdbProvider[]): Map<string, TmdbProvider> {
  const map = new Map<string, TmdbProvider>();
  for (const provider of providers) {
    map.set(normalizeProviderName(provider.provider_name), provider);
  }
  return map;
}

/** Busca coincidencia probando nombre normalizado + aliases. */
function findMatch(
  index: Map<string, TmdbProvider>,
  candidateNames: string[],
): TmdbProvider | undefined {
  for (const name of candidateNames) {
    const match = index.get(name);
    if (match) {
      return match;
    }
  }
  return undefined;
}

/**
 * Sincroniza los IDs de TMDB para todas las plataformas y devuelve el resultado.
 */
export async function syncProvidersWithTmdb(
  region: string = DEFAULT_REGION,
): Promise<ProviderSyncResult[]> {
  const [movieProviders, tvProviders] = await Promise.all([
    fetchWatchProviderList("movie", region),
    fetchWatchProviderList("tv", region),
  ]);

  const movieIndex = indexByNormalizedName(movieProviders);
  const tvIndex = indexByNormalizedName(tvProviders);

  const providers = await prisma.streamingProvider.findMany({
    include: { aliases: true },
    orderBy: { displayOrder: "asc" },
  });

  const results: ProviderSyncResult[] = [];

  for (const provider of providers) {
    const candidateNames = [
      provider.normalizedName,
      ...provider.aliases.map((alias) => alias.normalizedAlias),
    ];

    const movieMatch = findMatch(movieIndex, candidateNames);
    const tvMatch = findMatch(tvIndex, candidateNames);
    const matched = Boolean(movieMatch ?? tvMatch);
    const logoPath = movieMatch?.logo_path ?? tvMatch?.logo_path ?? provider.logoPath;

    await prisma.streamingProvider.update({
      where: { id: provider.id },
      data: {
        tmdbMovieProviderId: movieMatch?.provider_id ?? provider.tmdbMovieProviderId,
        tmdbTvProviderId: tvMatch?.provider_id ?? provider.tmdbTvProviderId,
        logoPath,
        integrationStatus: matched ? "MATCHED" : "UNAVAILABLE",
      },
    });

    results.push({
      slug: provider.slug,
      name: provider.name,
      tmdbMovieProviderId: movieMatch?.provider_id ?? provider.tmdbMovieProviderId ?? null,
      tmdbTvProviderId: tvMatch?.provider_id ?? provider.tmdbTvProviderId ?? null,
      matched,
    });
  }

  return results;
}
