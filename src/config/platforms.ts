/**
 * Definiciones de las 10 plataformas del MVP (región AR) usadas por el seed.
 *
 * NO se definen aquí IDs de TMDB, logos, app schemes ni deep links: esos datos
 * se obtienen/verifican en etapas posteriores. Los campos sin información
 * verificada quedan en `null` en la base de datos.
 *
 * `normalizedName` y `normalizedAlias` se derivan con `normalizeProviderName`
 * para mantener una única fuente de verdad y evitar inconsistencias.
 */
import { normalizeProviderName } from "@/lib/normalize";

/** Definición cruda de una plataforma (fuente de verdad del seed). */
export interface ProviderDefinition {
  slug: string;
  name: string;
  displayOrder: number;
  /** Solo páginas oficiales. */
  websiteUrl: string;
  /** Nombres alternativos para matchear con TMDB / denominaciones históricas. */
  aliases: string[];
}

/** Datos listos para insertar (con campos normalizados calculados). */
export interface ProviderSeed {
  slug: string;
  name: string;
  normalizedName: string;
  displayOrder: number;
  websiteUrl: string;
  aliases: ProviderAliasSeed[];
}

export interface ProviderAliasSeed {
  alias: string;
  normalizedAlias: string;
}

/**
 * Definiciones de plataformas. El `name` es el nombre a mostrar; el alias con
 * el mismo texto se incluye explícitamente para poder matchearlo también.
 *
 * Notas de decisión (ver docs/technical-risks.md):
 *   - "HBO Max" es alias de Max solo para detectar la denominación anterior.
 *   - "Apple TV" NO se agrega como alias para no confundir con Apple TV Store.
 *   - No se agregan variantes "... Amazon Channel" como alias principales.
 */
export const PROVIDER_DEFINITIONS: readonly ProviderDefinition[] = [
  {
    slug: "netflix",
    name: "Netflix",
    displayOrder: 1,
    websiteUrl: "https://www.netflix.com/ar/",
    aliases: ["Netflix"],
  },
  {
    slug: "amazon-prime-video",
    name: "Amazon Prime Video",
    displayOrder: 2,
    websiteUrl: "https://www.primevideo.com/",
    aliases: ["Amazon Prime Video", "Prime Video"],
  },
  {
    slug: "disney-plus",
    name: "Disney+",
    displayOrder: 3,
    websiteUrl: "https://www.disneyplus.com/es-ar",
    aliases: ["Disney+", "Disney Plus"],
  },
  {
    slug: "max",
    name: "Max",
    displayOrder: 4,
    websiteUrl: "https://www.max.com/ar/es",
    aliases: ["Max", "HBO Max"],
  },
  {
    slug: "paramount-plus",
    name: "Paramount+",
    displayOrder: 5,
    websiteUrl: "https://www.paramountplus.com/ar/",
    aliases: ["Paramount+", "Paramount Plus"],
  },
  {
    slug: "apple-tv-plus",
    name: "Apple TV+",
    displayOrder: 6,
    websiteUrl: "https://tv.apple.com/ar",
    aliases: ["Apple TV+", "Apple TV Plus"],
  },
  {
    slug: "mubi",
    name: "MUBI",
    displayOrder: 7,
    websiteUrl: "https://mubi.com/es/ar",
    aliases: ["MUBI"],
  },
  {
    slug: "crunchyroll",
    name: "Crunchyroll",
    displayOrder: 8,
    websiteUrl: "https://www.crunchyroll.com/es",
    aliases: ["Crunchyroll"],
  },
  {
    slug: "flow",
    name: "Flow",
    displayOrder: 9,
    websiteUrl: "https://www.flow.com.ar/",
    aliases: ["Flow", "Cablevisión Flow"],
  },
  {
    slug: "mercado-play",
    name: "Mercado Play",
    displayOrder: 10,
    websiteUrl: "https://www.mercadolibre.com.ar/play",
    aliases: ["Mercado Play"],
  },
] as const;

/**
 * Construye los datos del seed con los campos normalizados calculados.
 * Función pura: apta para tests.
 */
export function buildProviderSeedData(): ProviderSeed[] {
  return PROVIDER_DEFINITIONS.map((definition) => ({
    slug: definition.slug,
    name: definition.name,
    normalizedName: normalizeProviderName(definition.name),
    displayOrder: definition.displayOrder,
    websiteUrl: definition.websiteUrl,
    aliases: dedupeAliases(
      definition.aliases.map((alias) => ({
        alias,
        normalizedAlias: normalizeProviderName(alias),
      })),
    ),
  }));
}

/** Elimina aliases con el mismo `normalizedAlias` (mantiene el primero). */
function dedupeAliases(aliases: ProviderAliasSeed[]): ProviderAliasSeed[] {
  const seen = new Set<string>();
  const result: ProviderAliasSeed[] = [];
  for (const alias of aliases) {
    if (!seen.has(alias.normalizedAlias)) {
      seen.add(alias.normalizedAlias);
      result.push(alias);
    }
  }
  return result;
}
