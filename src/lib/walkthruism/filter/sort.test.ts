import { describe, expect, it } from "vitest";
import { sortGames, normalizeSortMode } from "./sort";
import type { FilterableGame } from "./types";

const games: FilterableGame[] = [
  {
    id: "b",
    slug: "beta",
    title: "Beta",
    developers: ["Zebra"],
    publishers: ["AAA Pub"],
    studios: [],
    engines: [],
    genres: [],
    tags: [],
    platforms: [],
    languages: [],
    regions: [],
    status: "released",
    releaseYear: 2020,
    ratingScore: 70,
    ratingVoteCount: 100,
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "a",
    slug: "alpha",
    title: "Alpha",
    developers: ["Acme"],
    publishers: ["Beta Pub"],
    studios: [],
    engines: [],
    genres: [],
    tags: [],
    platforms: [],
    languages: [],
    regions: [],
    status: "released",
    releaseYear: 2024,
    ratingScore: 95,
    ratingVoteCount: 10,
    updatedAt: "2026-01-01T00:00:00Z",
  },
];

describe("sort engine", () => {
  it("name-asc deterministic", () => {
    const out = sortGames(games, "name-asc");
    expect(out.map((g) => g.slug)).toEqual(["alpha", "beta"]);
  });
  it("name-desc", () => {
    expect(sortGames(games, "name-desc").map((g) => g.slug)).toEqual(["beta", "alpha"]);
  });
  it("rating-desc", () => {
    expect(sortGames(games, "rating-desc")[0].slug).toBe("alpha");
  });
  it("release-newest", () => {
    expect(sortGames(games, "release-newest")[0].releaseYear).toBe(2024);
  });
  it("developer-asc", () => {
    expect(sortGames(games, "developer-asc")[0].developers[0]).toBe("Acme");
  });
  it("legacy aliases normalize", () => {
    expect(normalizeSortMode("year")).toBe("release-newest");
    expect(normalizeSortMode("rating")).toBe("rating-desc");
  });
  it("stable across runs", () => {
    const a = sortGames(games, "name-asc").map((g) => g.id);
    const b = sortGames(games, "name-asc").map((g) => g.id);
    expect(a).toEqual(b);
  });
});
