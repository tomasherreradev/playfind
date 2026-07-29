/**
 * Repositorio de plataformas seleccionadas por el usuario.
 *
 * Funciones básicas para la relación N:M usuario ↔ plataforma. Todavía no existe
 * la interfaz de selección (onboarding); esta capa queda lista para usarse.
 */
import "server-only";

import type { UserStreamingProvider } from "@prisma/client";
import { prisma } from "@/server/db/prisma";

/** Lista las selecciones de un usuario. */
export function listByUser(userId: string): Promise<UserStreamingProvider[]> {
  return prisma.userStreamingProvider.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });
}

/** Devuelve solo los ids de las plataformas seleccionadas por el usuario. */
export async function findProviderIdsByUser(userId: string): Promise<string[]> {
  const rows = await prisma.userStreamingProvider.findMany({
    where: { userId },
    select: { providerId: true },
  });
  return rows.map((row) => row.providerId);
}

/** Devuelve los slugs de las plataformas seleccionadas por el usuario. */
export async function findProviderSlugsByUser(userId: string): Promise<string[]> {
  const rows = await prisma.userStreamingProvider.findMany({
    where: { userId },
    select: { provider: { select: { slug: true } } },
    orderBy: { provider: { displayOrder: "asc" } },
  });
  return rows.map((row) => row.provider.slug);
}

/** Reemplaza por completo la selección del usuario (transacción atómica). */
export async function setUserProviders(userId: string, providerIds: string[]): Promise<void> {
  await prisma.$transaction([
    prisma.userStreamingProvider.deleteMany({ where: { userId } }),
    ...(providerIds.length > 0
      ? [
          prisma.userStreamingProvider.createMany({
            data: providerIds.map((providerId) => ({ userId, providerId })),
            skipDuplicates: true,
          }),
        ]
      : []),
  ]);
}

/** Agrega una selección (idempotente: ignora duplicados). */
export async function addUserProvider(userId: string, providerId: string): Promise<void> {
  await prisma.userStreamingProvider.upsert({
    where: { userId_providerId: { userId, providerId } },
    update: {},
    create: { userId, providerId },
  });
}

/** Quita una selección. No falla si no existía. */
export async function removeUserProvider(userId: string, providerId: string): Promise<void> {
  await prisma.userStreamingProvider.deleteMany({ where: { userId, providerId } });
}
