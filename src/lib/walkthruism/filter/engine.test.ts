import { describe, expect, it } from "vitest";
import { applyStructuredFilters, filterGames } from "./engine";
import type { FilterableGame } from "./types";

const sample: FilterableGame[] = [
  {
    id: "1",
    slug: "a",
    title: "Open RPG",
    developers: ["Studio A"],
    publishers: ["Pub A"],
    studios: [],
    engines: [],
    genres: ["RPG", "Open World"],
    tags: ["Exploration"],
    platforms: ["PC"],
    languages: [],
    regions: [],
    status: "released",
    ratingScore: 90,
    ratingScale: 100,
  },
  {
    id: "2",
    slug: "b",
    title: "Horror Turn",
    developers: ["Studio B"],
    publishers: ["Pub B"],
    studios: [],
    engines: [],
    genres: ["RPG", "Turn-Based", "Horror"],
    tags: [],
    platforms: ["PlayStation 5"],
    languages: [],
    regions: [],
    status: "released",
    ratingScore: 70,
    ratingScale: 100,
  },
];

describe("genre include + exclude", () => {
  it("INCLUDE RPG + Open World AND EXCLUDE Turn-Based + Horror", () => {
    const out = applyStructuredFilters(sample, {
      includeGenres: ["RPG", "Open World"],
      excludeGenres: ["Turn-Based", "Horror"],
    });
    expect(out.map((g) => g.slug)).toEqual(["a"]);
  });

  it("rating min on 10-point scale against 100-point docs", () => {
    const out = applyStructuredFilters(sample, {
      ratingMin: 8,
      ratingScale: 10,
    });
    expect(out.map((g) => g.slug)).toEqual(["a"]);
  });
});
