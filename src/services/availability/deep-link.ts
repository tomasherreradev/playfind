/**
 * Resolución de enlaces "Ir a la plataforma".
 *
 * Estrategia por capas (ver docs/database.md):
 *  1. Deep link verificado (tabla `provider_deep_links`) si existe.
 *  2. Fallback al sitio web oficial de la plataforma.
 *
 * TMDB no expone deep links directos al título dentro de cada app, por eso el
 * fallback es honesto (sitio web) y los deep links se cargan cuando se verifican.
 */
import "server-only";

import { DEFAULT_REGION } from "@/config/constants";
import { findProviderIdBySlug } from "@/repositories/streaming-provider-repository";
import { prisma } from "@/server/db/prisma";
import type { KnownPlatform } from "@/types/availability";
import type { MediaType } from "@/types/media";

export type ProviderLinkKind = "deeplink" | "website" | "unavailable";

export interface ProviderLink {
  slug: string;
  name: string;
  url: string | null;
  kind: ProviderLinkKind;
}

/** Resuelve el mejor enlace disponible para abrir un título en una plataforma. */
export async function resolveProviderLink(
  tmdbId: number,
  mediaType: MediaType,
  platform: KnownPlatform,
): Promise<ProviderLink> {
  const providerId = await findProviderIdBySlug(platform.slug);

  if (providerId) {
    const deepLink = await prisma.providerDeepLink.findUnique({
      where: {
        tmdbId_mediaType_providerId_countryCode: {
          tmdbId,
          mediaType: mediaType === "movie" ? "MOVIE" : "TV",
          providerId,
          countryCode: DEFAULT_REGION,
        },
      },
    });

    if (deepLink?.isVerified) {
      return {
        slug: platform.slug,
        name: platform.name,
        url: deepLink.appUrl ?? deepLink.webUrl,
        kind: "deeplink",
      };
    }
  }

  if (platform.websiteUrl) {
    return { slug: platform.slug, name: platform.name, url: platform.websiteUrl, kind: "website" };
  }

  return { slug: platform.slug, name: platform.name, url: null, kind: "unavailable" };
}

/** Resuelve los enlaces para una lista de plataformas. */
export async function resolveProviderLinks(
  tmdbId: number,
  mediaType: MediaType,
  platforms: KnownPlatform[],
): Promise<ProviderLink[]> {
  return Promise.all(platforms.map((platform) => resolveProviderLink(tmdbId, mediaType, platform)));
}
