/**
 * Cliente Prisma (singleton).
 *
 * En desarrollo, Next.js recarga los módulos y crearía múltiples instancias de
 * PrismaClient (agotando el pool de conexiones). Se cachea en `globalThis`.
 */
import "server-only";

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
