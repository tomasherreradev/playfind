/**
 * Punto de acceso único al catálogo de medios para la capa de aplicación.
 *
 * El resto de la app importa `mediaCatalog` (tipo `MediaCatalogProvider`) sin
 * conocer que por debajo está TMDB. Esto permite cambiar/mockear la fuente.
 */
import "server-only";

import { TmdbMediaProvider } from "@/integrations/tmdb/tmdb-media-provider";
import type { MediaCatalogProvider } from "./media-provider";

export const mediaCatalog: MediaCatalogProvider = new TmdbMediaProvider();

export type { MediaCatalogProvider } from "./media-provider";
