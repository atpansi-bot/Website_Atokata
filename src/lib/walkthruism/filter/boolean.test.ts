import { describe, expect, it } from "vitest";
import { matchAnd, matchOr, matchNot } from "./boolean";
import { applyStructuredFilters } from "./engine";
import { searchToCriteria, criteriaToSearch } from "./url";
import type { FilterableGame } from "./types";

const games: FilterableGame[] = [
  {
    id: "1",
    slug: "a",
    title: "RPG Action",
    developers: [],
    publishers: [],
    studios: [],
    engines: [],
    genres: ["RPG", "Action"],
    tags: ["Open World", "Exploration"],
    platforms: ["PC"],
    languages: [],
    regions: [],
    status: "released",
  },
  {
    id: "2",
    slug: "b",
    title: "Horror Gacha",
    developers: [],
    publishers: [],
    studios: [],
    engines: [],
    genres: ["Horror", "RPG"],
    tags: ["Gacha"],
    platforms: ["Mobile"],
    languages: [],
    regions: [],
    status: "early-access",
  },
];

describe("AND OR NOT", () => {
  it("OR genres", () => {
    expect(matchOr(["RPG", "Puzzle"], ["action", "rpg"])).toBe(true);
  });
  it("AND tags", () => {
    expect(matchAnd(["Open World", "Exploration"], ["open world", "exploration"])).toBe(true);
    expect(matchAnd(["Open World"], ["open world", "exploration"])).toBe(false);
  });
  it("NOT exclude", () => {
    expect(matchNot(["RPG", "Action"], ["horror", "gacha"])).toBe(true);
    expect(matchNot(["Horror"], ["horror"])).toBe(false);
  });
});

describe("engine + URL", () => {
  it("genre=rpg,action is OR; exclude horror,gacha", () => {
    const c = searchToCriteria({
      genre: "rpg,action",
      tag: "open-world,exploration",
      exclude: "horror,gacha",
    });
    expect(c.genreMode).toBe("or");
    expect(c.tagMode).toBe("and");
    const out = applyStructuredFilters(games, c);
    expect(out.map((g) => g.slug)).toEqual(["a"]);
  });

  it("round-trip URL", () => {
    const c = searchToCriteria({ genre: "rpg,action", exclude: "horror,gacha", sort: "rating" });
    const params = criteriaToSearch(c);
    expect(params.genre).toBe("rpg,action");
    expect(params.exclude).toBe("horror,gacha");
    expect(params.sort).toBe("rating");
    const back = searchToCriteria(params);
    expect(back.includeGenres).toEqual(["rpg", "action"]);
    expect(back.exclude).toEqual(["horror", "gacha"]);
  });
});
