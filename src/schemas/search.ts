/**
 * Esquemas Zod para validar la entrada de las funcionalidades de búsqueda.
 * Se usan tanto en endpoints internos como en Server Actions.
 */
import { z } from "zod";

export const mediaTypeSchema = z.enum(["movie", "tv"]);

export const searchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(1, "Ingresá un término de búsqueda.")
    .max(100, "La búsqueda es demasiado larga."),
  page: z.coerce.number().int().min(1).max(500).default(1),
});

export const discoverByGenreSchema = z.object({
  mediaType: mediaTypeSchema,
  genreId: z.coerce.number().int().positive(),
  page: z.coerce.number().int().min(1).max(500).default(1),
});

export const mediaParamsSchema = z.object({
  mediaType: mediaTypeSchema,
  id: z.coerce.number().int().positive(),
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
export type DiscoverByGenreInput = z.infer<typeof discoverByGenreSchema>;
export type MediaParamsInput = z.infer<typeof mediaParamsSchema>;
