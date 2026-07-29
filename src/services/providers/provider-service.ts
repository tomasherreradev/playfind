/**
 * Servicio de plataformas.
 *
 * Orquesta el acceso a datos (vía repositorio) y expone un "view model" seguro
 * para la UI, sin filtrar campos internos innecesarios de Prisma.
 */
import "server-only";

import type { ProviderIntegrationStatus } from "@prisma/client";
import {
  countEnabled,
  findAllEnabled,
  findWithAliases,
} from "@/repositories/streaming-provider-repository";

/** Representación de una plataforma para mostrar en la UI. */
export interface ProviderListItem {
  id: string;
  slug: string;
  name: string;
  displayOrder: number;
  integrationStatus: ProviderIntegrationStatus;
  isEnabled: boolean;
  aliasCount: number;
  hasTmdbMovieId: boolean;
  hasTmdbTvId: boolean;
}

/** Devuelve las plataformas (con conteo de aliases) para la página /plataformas. */
export async function getProviderListForDisplay(): Promise<ProviderListItem[]> {
  const providers = await findWithAliases();
  return providers.map((provider) => ({
    id: provider.id,
    slug: provider.slug,
    name: provider.name,
    displayOrder: provider.displayOrder,
    integrationStatus: provider.integrationStatus,
    isEnabled: provider.isEnabled,
    aliasCount: provider.aliases.length,
    hasTmdbMovieId: provider.tmdbMovieProviderId !== null,
    hasTmdbTvId: provider.tmdbTvProviderId !== null,
  }));
}

/** Cantidad de plataformas habilitadas. */
export function getEnabledProviderCount(): Promise<number> {
  return countEnabled();
}

/** Plataforma seleccionable (para la pantalla de "Mis plataformas"). */
export interface SelectableProvider {
  slug: string;
  name: string;
  logoPath: string | null;
}

/** Plataformas habilitadas para que el usuario marque a cuáles está suscripto. */
export async function getSelectableProviders(): Promise<SelectableProvider[]> {
  const providers = await findAllEnabled();
  return providers.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    logoPath: provider.logoPath,
  }));
}
