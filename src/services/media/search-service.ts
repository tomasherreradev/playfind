/**
 * Servicio de búsqueda de PlayFinder.
 *
 * Orquesta el catálogo (TMDB) + disponibilidad para producir view models listos
 * para la UI. Soporta búsqueda por nombre, exploración por género y por persona
 * (actor/director). Todo server-side.
 */
import "server-only";

import { attachAvailability } from "@/services/availability/availability-service";
import { mediaCatalog } from "@/services/media";
import type { SearchResultItem } from "@/types/availability";
import type { Genre, MediaType, PersonSummary } from "@/types/media";

export type SearchMode = "name" | "genre" | "actor";

export interface SearchQuery {
  mode: SearchMode;
  query: string;
  mediaType: MediaType;
  genreId: number | null;
  page: number;
  mySlugs: readonly string[];
  onlyMine: boolean;
}

export interface SearchOutcome {
  items: SearchResultItem[];
  totalPages: number;
  totalResults: number;
  page: number;
  /** Persona destacada cuando el modo es "actor". */
  person: PersonSummary | null;
  /** Otras personas coincidentes (modo actor) para elegir. */
  otherPeople: PersonSummary[];
}

const EMPTY_OUTCOME: SearchOutcome = {
  items: [],
  totalPages: 0,
  totalResults: 0,
  page: 1,
  person: null,
  otherPeople: [],
};

/** Aplica el filtro "solo mis plataformas" si corresponde. */
function applyMineFilter(items: SearchResultItem[], onlyMine: boolean): SearchResultItem[] {
  return onlyMine ? items.filter((item) => item.inMyPlatforms) : items;
}

async function searchByName(input: SearchQuery): Promise<SearchOutcome> {
  const result = await mediaCatalog.search({ query: input.query, page: input.page });
  const withAvailability = await attachAvailability(result.results, input.mySlugs);
  return {
    items: applyMineFilter(withAvailability, input.onlyMine),
    totalPages: result.totalPages,
    totalResults: result.totalResults,
    page: result.page,
    person: null,
    otherPeople: [],
  };
}

async function browseByGenre(input: SearchQuery): Promise<SearchOutcome> {
  if (input.genreId == null) {
    return EMPTY_OUTCOME;
  }
  const result = await mediaCatalog.discoverByGenre({
    mediaType: input.mediaType,
    genreId: input.genreId,
    page: input.page,
  });
  const withAvailability = await attachAvailability(result.results, input.mySlugs);
  return {
    items: applyMineFilter(withAvailability, input.onlyMine),
    totalPages: result.totalPages,
    totalResults: result.totalResults,
    page: result.page,
    person: null,
    otherPeople: [],
  };
}

async function searchByActor(input: SearchQuery): Promise<SearchOutcome> {
  const people = await mediaCatalog.searchPeople(input.query, 1);
  const [person, ...rest] = people.results;
  if (!person) {
    return EMPTY_OUTCOME;
  }

  const withAvailability = await attachAvailability(person.knownFor, input.mySlugs);
  const items = applyMineFilter(withAvailability, input.onlyMine);

  return {
    items,
    totalPages: 1,
    totalResults: items.length,
    page: 1,
    person,
    otherPeople: rest.slice(0, 5),
  };
}

/** Ejecuta la búsqueda según el modo indicado. */
export async function runSearch(input: SearchQuery): Promise<SearchOutcome> {
  const trimmed = input.query.trim();

  if (input.mode === "genre") {
    return browseByGenre(input);
  }

  if (trimmed.length === 0) {
    return EMPTY_OUTCOME;
  }

  if (input.mode === "actor") {
    return searchByActor({ ...input, query: trimmed });
  }

  return searchByName({ ...input, query: trimmed });
}

/** Lista de géneros para el selector de la UI. */
export function getGenresFor(mediaType: MediaType): Promise<Genre[]> {
  return mediaCatalog.getGenres(mediaType);
}
