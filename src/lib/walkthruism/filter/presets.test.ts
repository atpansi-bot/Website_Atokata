import { describe, expect, it } from "vitest";
import { FILTER_PRESETS, applyPreset, getPreset } from "./presets";
import { filterGames } from "./engine";
import type { FilterableGame } from "./types";

const games: FilterableGame[] = [
  {
    id: "1",
    slug: "ow",
    title: "Open Lands",
    developers: [],
    publishers: [],
    studios: [],
    engines: [],
    genres: ["Open World", "RPG"],
    tags: ["Indie"],
    platforms: ["PC"],
    languages: [],
    regions: [],
    status: "released",
    releaseYear: 2024,
    ratingScore: 92,
    ratingScale: 100,
    updatedAt: "2026-09-01T00:00:00Z",
  },
  {
    id: "2",
    slug: "old",
    title: "Old Title",
    developers: [],
    publishers: [],
    studios: [],
    engines: [],
    genres: ["Puzzle"],
    tags: [],
    platforms: ["PC"],
    languages: [],
    regions: [],
    status: "released",
    releaseYear: 2010,
    ratingScore: 50,
    ratingScale: 100,
    updatedAt: "2020-01-01T00:00:00Z",
  },
];

describe("filter presets", () => {
  it("exposes all expected preset ids", () => {
    const ids = FILTER_PRESETS.map((p) => p.id);
    expect(ids).toContain("open-world");
    expect(ids).toContain("highest-rated");
    expect(ids).toContain("free-games");
  });

  it("open-world preset filters to real genre match", () => {
    const p = getPreset("open-world")!;
    const out = filterGames(games, p.criteria);
    expect(out.map((g) => g.slug)).toEqual(["ow"]);
  });

  it("highest-rated sorts by score", () => {
    const p = getPreset("highest-rated")!;
    const out = filterGames(games, applyPreset({}, p.id));
    expect(out[0].slug).toBe("ow");
  });

  it("newest-releases sorts by year", () => {
    const out = filterGames(games, getPreset("newest-releases")!.criteria);
    expect(out[0].releaseYear).toBe(2024);
  });
});
