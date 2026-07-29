/**
 * Comprobaciones de salud para la pantalla de diagnóstico.
 *
 * Estas funciones son TOLERANTES A FALLOS a propósito: leen `process.env` de
 * forma cruda (sin la validación estricta de `@/config/env`) para poder
 * reportar el estado incluso cuando falta configuración, sin que la pantalla
 * se caiga. Nunca exponen valores de secretos (solo presencia/longitud).
 */
import "server-only";

import { describeSecretPresence, toSafeMessage } from "@/lib/redact";
import type { HealthResult } from "@/types/health";

/** Verifica la conexión a MySQL con una consulta mínima. */
export async function checkDatabase(): Promise<HealthResult> {
  if (!process.env.DATABASE_URL) {
    return {
      level: "error",
      label: "No configurada",
      detail: "Falta la variable DATABASE_URL. Copiá .env.example a .env.",
    };
  }

  try {
    // Import dinámico para que un fallo de configuración no rompa el módulo.
    const { prisma } = await import("@/server/db/prisma");
    await prisma.$queryRaw`SELECT 1`;
    return {
      level: "ok",
      label: "Conectada",
      detail: "Consulta de verificación ejecutada correctamente.",
    };
  } catch (error) {
    return {
      level: "error",
      label: "Sin conexión",
      detail: `No se pudo conectar. ¿Está MySQL (XAMPP) iniciado? Detalle: ${toSafeMessage(error)}`,
    };
  }
}

/** Verifica que el token de TMDB esté presente (nunca lo muestra). */
export function checkTmdb(): HealthResult {
  const token = process.env.TMDB_ACCESS_TOKEN;
  if (!token) {
    return {
      level: "error",
      label: "No configurado",
      detail: "Falta la variable TMDB_ACCESS_TOKEN.",
    };
  }
  return {
    level: "ok",
    label: "Configurado",
    detail: `Token de TMDB ${describeSecretPresence(token)}.`,
  };
}

/** Verifica la configuración mínima de autenticación. */
export function checkAuth(): HealthResult {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    return {
      level: "error",
      label: "No configurada",
      detail: "Falta la variable AUTH_SECRET. Generá una con `npx auth secret`.",
    };
  }
  const isProd = process.env.NODE_ENV === "production";
  if (isProd && secret.length < 32) {
    return {
      level: "warn",
      label: "Débil",
      detail: "En producción AUTH_SECRET debería tener al menos 32 caracteres.",
    };
  }
  return {
    level: "ok",
    label: "Configurada",
    detail: `AUTH_SECRET ${describeSecretPresence(secret)}. Login con credenciales activo (home).`,
  };
}

/** Estado general de la app (siempre OK si el server renderiza). */
export function checkApp(): HealthResult {
  return {
    level: "ok",
    label: "En línea",
    detail: `Entorno: ${process.env.NODE_ENV ?? "development"}.`,
  };
}

/** Cuenta las plataformas habilitadas cargadas en la base. */
export async function checkProviders(): Promise<HealthResult> {
  try {
    const { getEnabledProviderCount } = await import("@/services/providers/provider-service");
    const count = await getEnabledProviderCount();
    if (count === 0) {
      return {
        level: "warn",
        label: "Vacío",
        detail: "No hay plataformas cargadas. Ejecutá npm run db:seed.",
      };
    }
    return {
      level: "ok",
      label: `${count} habilitadas`,
      detail: "Plataformas leídas desde MySQL.",
    };
  } catch (error) {
    return {
      level: "error",
      label: "Error",
      detail: `No se pudieron leer las plataformas. ${toSafeMessage(error)}`,
    };
  }
}

/** Verifica el historial de migraciones aplicadas (tabla _prisma_migrations). */
export async function checkMigrations(): Promise<HealthResult> {
  if (!process.env.DATABASE_URL) {
    return {
      level: "warn",
      label: "No verificable",
      detail: "Sin DATABASE_URL no se puede leer el estado de migraciones.",
    };
  }
  try {
    const { prisma } = await import("@/server/db/prisma");
    const rows = await prisma.$queryRaw<
      Array<{ count: bigint }>
    >`SELECT COUNT(*) AS count FROM _prisma_migrations WHERE finished_at IS NOT NULL`;
    const count = Number(rows[0]?.count ?? 0);
    if (count === 0) {
      return {
        level: "warn",
        label: "Pendientes",
        detail: "No hay migraciones aplicadas. Ejecutá npm run db:migrate.",
      };
    }
    return {
      level: "ok",
      label: `${count} aplicadas`,
      detail: "Modelo Prisma sincronizado con la base.",
    };
  } catch {
    return {
      level: "warn",
      label: "No verificable",
      detail: "No se pudo leer el historial de migraciones.",
    };
  }
}
