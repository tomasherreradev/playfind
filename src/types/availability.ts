import type { MediaSummary, ProviderAvailability } from "@/types/media";

/** Plataforma conocida (gestionada por PlayFinder) donde está disponible un título. */
export interface KnownPlatform {
  slug: string;
  name: string;
  logoPath: string | null;
  websiteUrl: string | null;
  tmdbProviderId: number;
}

/** Disponibilidad de un título mapeada a nuestras plataformas. */
export interface TitleAvailability {
  /** Plataformas gestionadas (por suscripción / flatrate) donde está incluido. */
  known: KnownPlatform[];
  /** Otros proveedores flatrate de TMDB que no gestionamos. */
  otherFlatrate: ProviderAvailability[];
  /** Enlace agregador de TMDB/JustWatch para "dónde ver". */
  tmdbWatchLink: string | null;
}

/** Ítem de resultado de búsqueda con disponibilidad adjunta. */
export interface SearchResultItem {
  media: MediaSummary;
  known: KnownPlatform[];
  inMyPlatforms: boolean;
  tmdbWatchLink: string | null;
}
