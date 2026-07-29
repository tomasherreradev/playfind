import { describe, expect, it, vi } from "vitest";

// next/headers no existe fuera de una request de Next: se mockea para poder
// importar el módulo y testear la lógica pura (sanitizeSlugs).
vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

// Auth.js arrastra next/server (no resoluble en Vitest): se mockea la config.
vi.mock("@/server/auth/config", () => ({
  auth: vi.fn(),
}));

// El repositorio toca Prisma: no se usa en estos tests puros pero se importa.
vi.mock("@/repositories/user-streaming-provider-repository", () => ({
  findProviderSlugsByUser: vi.fn(),
}));

import { PROVIDER_DEFINITIONS } from "@/config/platforms";
import { sanitizeSlugs } from "@/services/user-selection/selection";

const validSlug = PROVIDER_DEFINITIONS[0]!.slug;
const anotherValidSlug = PROVIDER_DEFINITIONS[1]!.slug;

describe("sanitizeSlugs", () => {
  it("mantiene solo slugs válidos y conocidos", () => {
    expect(sanitizeSlugs([validSlug, "no-existe", 123, null])).toEqual([validSlug]);
  });

  it("deduplica manteniendo el orden de aparición", () => {
    expect(sanitizeSlugs([validSlug, anotherValidSlug, validSlug])).toEqual([
      validSlug,
      anotherValidSlug,
    ]);
  });

  it("devuelve un array vacío cuando no hay entradas válidas", () => {
    expect(sanitizeSlugs(["x", "", undefined])).toEqual([]);
  });
});
