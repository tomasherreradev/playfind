import { describe, expect, it } from "vitest";
import {
  mapAvailability,
  mapMovieSummary,
  mapTvSummary,
  parseYear,
} from "@/integrations/tmdb/mappers";
import type {
  TmdbMovieResult,
  TmdbTvResult,
  TmdbWatchProviderRegion,
} from "@/integrations/tmdb/types";

describe("parseYear", () => {
  it("extrae el año de una fecha válida", () => {
    expect(parseYear("2019-05-10")).toBe(2019);
  });

  it("devuelve null para fecha ausente o vacía", () => {
    expect(parseYear(undefined)).toBeNull();
    expect(parseYear("")).toBeNull();
  });
});

describe("mapMovieSummary", () => {
  it("mapea una película de TMDB al modelo común", () => {
    const movie: TmdbMovieResult = {
      id: 42,
      title: "Una Película",
      original_title: "A Movie",
      overview: "Sinopsis",
      poster_path: "/poster.jpg",
      backdrop_path: null,
      release_date: "2020-01-02",
      genre_ids: [18, 35],
      vote_average: 7.5,
      adult: false,
    };
    const media = mapMovieSummary(movie);
    expect(media).toMatchObject({
      id: 42,
      mediaType: "movie",
      title: "Una Película",
      releaseYear: 2020,
      genreIds: [18, 35],
      voteAverage: 7.5,
    });
  });
});

describe("mapTvSummary", () => {
  it("usa name/first_air_date para series", () => {
    const tv: TmdbTvResult = {
      id: 7,
      name: "Una Serie",
      original_name: "A Series",
      overview: "Sinopsis",
      poster_path: null,
      backdrop_path: null,
      first_air_date: "2015-09-01",
      genre_ids: [10765],
      vote_average: 8.1,
    };
    const media = mapTvSummary(tv);
    expect(media.mediaType).toBe("tv");
    expect(media.title).toBe("Una Serie");
    expect(media.releaseYear).toBe(2015);
  });
});

describe("mapAvailability", () => {
  const region: TmdbWatchProviderRegion = {
    link: "https://www.themoviedb.org/movie/42/watch?locale=AR",
    flatrate: [
      { provider_id: 8, provider_name: "Netflix", logo_path: "/n.jpg", display_priority: 1 },
    ],
  };

  it("mapea flatrate y deja rent/buy vacíos si no vienen", () => {
    const result = mapAvailability(42, "movie", "AR", region);
    expect(result.flatrate).toHaveLength(1);
    expect(result.flatrate[0]?.name).toBe("Netflix");
    expect(result.rent).toEqual([]);
    expect(result.buy).toEqual([]);
    expect(result.tmdbWatchLink).toContain("themoviedb.org");
  });

  it("devuelve listas vacías cuando la región no existe", () => {
    const result = mapAvailability(42, "movie", "AR", undefined);
    expect(result.flatrate).toEqual([]);
    expect(result.tmdbWatchLink).toBeNull();
  });
});
