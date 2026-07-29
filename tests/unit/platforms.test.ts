import { describe, expect, it } from "vitest";
import { buildProviderSeedData, PROVIDER_DEFINITIONS } from "@/config/platforms";

describe("buildProviderSeedData (datos del seed)", () => {
  const seed = buildProviderSeedData();

  it("crea exactamente 10 plataformas", () => {
    expect(seed).toHaveLength(10);
  });

  it("mantiene slugs únicos", () => {
    const slugs = seed.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("mantiene displayOrder del 1 al 10", () => {
    const orders = seed.map((p) => p.displayOrder).sort((a, b) => a - b);
    expect(orders).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("no asigna IDs de TMDB ficticios (no expone esos campos)", () => {
    for (const provider of seed) {
      expect(provider).not.toHaveProperty("tmdbMovieProviderId");
      expect(provider).not.toHaveProperty("tmdbTvProviderId");
    }
  });

  it("crea aliases con nombre y normalizado", () => {
    for (const provider of seed) {
      expect(provider.aliases.length).toBeGreaterThanOrEqual(1);
      for (const alias of provider.aliases) {
        expect(alias.alias.length).toBeGreaterThan(0);
        expect(alias.normalizedAlias.length).toBeGreaterThan(0);
      }
    }
  });

  it("calcula normalizedName determinista para cada plataforma", () => {
    const bySlug = Object.fromEntries(seed.map((p) => [p.slug, p.normalizedName]));
    expect(bySlug["disney-plus"]).toBe("disney plus");
    expect(bySlug["paramount-plus"]).toBe("paramount plus");
    expect(bySlug["apple-tv-plus"]).toBe("apple tv plus");
    expect(bySlug["amazon-prime-video"]).toBe("amazon prime video");
    expect(bySlug["mubi"]).toBe("mubi");
  });

  it("incluye 'HBO Max' como alias de Max (denominación anterior)", () => {
    const max = seed.find((p) => p.slug === "max");
    const normalized = max?.aliases.map((a) => a.normalizedAlias) ?? [];
    expect(normalized).toContain("hbo max");
  });

  it("NO agrega 'Apple TV' (a secas) como alias de Apple TV+", () => {
    const apple = seed.find((p) => p.slug === "apple-tv-plus");
    const normalized = apple?.aliases.map((a) => a.normalizedAlias) ?? [];
    expect(normalized).not.toContain("apple tv");
    expect(normalized).toContain("apple tv plus");
  });

  it("usa solo URLs oficiales https en las definiciones", () => {
    for (const definition of PROVIDER_DEFINITIONS) {
      expect(definition.websiteUrl.startsWith("https://")).toBe(true);
    }
  });
});
