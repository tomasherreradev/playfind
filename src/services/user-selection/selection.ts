/**
 * Selección de plataformas del usuario (sin login todavía).
 *
 * Se persiste en una cookie httpOnly (`pf_providers`) con la lista de slugs.
 * Cuando exista login, esta selección migrará a `user_streaming_providers`.
 */
import "server-only";

import { cookies } from "next/headers";
import { PROVIDER_DEFINITIONS } from "@/config/platforms";
import { findProviderSlugsByUser } from "@/repositories/user-streaming-provider-repository";
import { auth } from "@/server/auth/config";

export const SELECTION_COOKIE = "pf_providers";

const VALID_SLUGS = new Set(PROVIDER_DEFINITIONS.map((provider) => provider.slug));

/** Valida y deduplica una lista de slugs contra las plataformas conocidas. */
export function sanitizeSlugs(values: readonly unknown[]): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    if (typeof value === "string" && VALID_SLUGS.has(value) && !seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }
  return result;
}

/**
 * Lee los slugs de plataformas seleccionadas.
 *
 * - Con sesión: desde la base (`user_streaming_providers`).
 * - Sin sesión: desde la cookie `pf_providers`.
 */
export async function getSelectedSlugs(): Promise<string[]> {
  const session = await auth();
  if (session?.user?.id) {
    return findProviderSlugsByUser(session.user.id);
  }

  const store = await cookies();
  const raw = store.get(SELECTION_COOKIE)?.value;
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? sanitizeSlugs(parsed) : [];
  } catch {
    return [];
  }
}
