/**
 * Repositorio de plataformas de streaming.
 *
 * Encapsula el acceso a datos (Prisma) para `StreamingProvider`. La lógica de
 * negocio y la UI NO usan Prisma directamente. Las funciones tienen tipos
 * explícitos y pueden mockearse en tests (mockeando "@/server/db/prisma").
 */
import "server-only";

import type { ProviderAlias, StreamingProvider } from "@prisma/client";
import { prisma } from "@/server/db/prisma";

/** Proveedor con sus aliases incluidos. */
export type ProviderWithAliases = StreamingProvider & { aliases: ProviderAlias[] };

/** Devuelve las plataformas habilitadas, ordenadas por `displayOrder`. */
export function findAllEnabled(): Promise<StreamingProvider[]> {
  return prisma.streamingProvider.findMany({
    where: { isEnabled: true },
    orderBy: { displayOrder: "asc" },
  });
}

/** Busca una plataforma por su slug. Devuelve `null` si no existe. */
export function findBySlug(slug: string): Promise<StreamingProvider | null> {
  return prisma.streamingProvider.findUnique({ where: { slug } });
}

/** Busca una plataforma por su id. Devuelve `null` si no existe. */
export function findById(id: string): Promise<StreamingProvider | null> {
  return prisma.streamingProvider.findUnique({ where: { id } });
}

/** Devuelve el id interno de una plataforma a partir de su slug. */
export async function findProviderIdBySlug(slug: string): Promise<string | null> {
  const provider = await prisma.streamingProvider.findUnique({
    where: { slug },
    select: { id: true },
  });
  return provider?.id ?? null;
}

/** Devuelve los ids internos de un conjunto de slugs. */
export async function findIdsBySlugs(slugs: string[]): Promise<string[]> {
  if (slugs.length === 0) {
    return [];
  }
  const rows = await prisma.streamingProvider.findMany({
    where: { slug: { in: slugs } },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}

/** Devuelve todas las plataformas con sus aliases, ordenadas por `displayOrder`. */
export function findWithAliases(): Promise<ProviderWithAliases[]> {
  return prisma.streamingProvider.findMany({
    orderBy: { displayOrder: "asc" },
    include: { aliases: { orderBy: { createdAt: "asc" } } },
  });
}

/** Devuelve las plataformas habilitadas para un conjunto de slugs. */
export function findEnabledBySlugs(slugs: string[]): Promise<StreamingProvider[]> {
  if (slugs.length === 0) {
    return Promise.resolve([]);
  }
  return prisma.streamingProvider.findMany({
    where: { slug: { in: slugs }, isEnabled: true },
    orderBy: { displayOrder: "asc" },
  });
}

/** Cuenta las plataformas habilitadas. */
export function countEnabled(): Promise<number> {
  return prisma.streamingProvider.count({ where: { isEnabled: true } });
}
