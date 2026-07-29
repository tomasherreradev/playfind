/**
 * Repositorio de usuarios. Encapsula el acceso a `User` vía Prisma.
 */
import "server-only";

import type { User } from "@prisma/client";
import { prisma } from "@/server/db/prisma";

/** Busca un usuario por email exacto (case-insensitive por collation de MySQL). */
export function findByEmail(email: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
}

/**
 * Busca un usuario por email o por nombre visible (displayName).
 * Útil para permitir login con "Sebastian" o con el email.
 */
export function findByEmailOrDisplayName(identifier: string): Promise<User | null> {
  const value = identifier.trim();
  return prisma.user.findFirst({
    where: {
      OR: [{ email: value.toLowerCase() }, { displayName: value }],
    },
  });
}

/** Crea un usuario con contraseña ya hasheada. */
export function createUser(data: {
  email: string;
  passwordHash: string;
  displayName: string;
}): Promise<User> {
  return prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      displayName: data.displayName,
    },
  });
}

/** Indica si el usuario ya completó el onboarding (elegir plataformas). */
export async function isOnboardingCompleted(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { onboardingCompleted: true },
  });
  return user?.onboardingCompleted ?? false;
}

/** Marca el onboarding como completado. */
export async function markOnboardingCompleted(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { onboardingCompleted: true },
  });
}
