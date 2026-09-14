import { describe, expect, it } from "vitest";
import { newRule, rulesToCriteria, formatRulesSummary } from "./advanced-query";
import { filterGames } from "./engine";
import type { FilterableGame } from "./types";

const sample: FilterableGame[] = [
  {
    id: "1",
    slug: "a",
    title: "Open RPG PC",
    developers: [],
    publishers: [],
    studios: [],
    engines: [],
    genres: ["RPG", "Action"],
    tags: ["Open World"],
    platforms: ["PC"],
    languages: [],
    regions: [],
    releaseYear: 2022,
    status: "released",
    ratingScore: 85,
    ratingScale: 100,
  },
  {
    id: "2",
    slug: "b",
    title: "Horror RPG",
    developers: [],
    publishers: [],
    studios: [],
    engines: [],
    genres: ["RPG"],
    tags: ["Horror", "Open World"],
    platforms: ["PC"],
    languages: [],
    regions: [],
    releaseYear: 2021,
    status: "released",
    ratingScore: 90,
    ratingScale: 100,
  },
];

describe("advanced query builder", () => {
  it("compiles example query and filters via same engine", () => {
    const rules = [
      newRule({ field: "genre", operator: "eq", value: "RPG" }),
      newRule({ field: "platform", operator: "eq", value: "PC" }),
      newRule({ field: "rating", operator: "gte", value: "8" }),
      newRule({ field: "year", operator: "gte", value: "2020" }),
      newRule({ field: "tag", operator: "eq", value: "Open World" }),
      newRule({ field: "tag", operator: "not", value: "Horror" }),
    ];
    const c = rulesToCriteria(rules);
    expect(c.includeGenres).toEqual(["RPG"]);
    expect(c.platform).toBe("PC");
    expect(c.ratingMin).toBe(80);
    expect(c.releaseYearMin).toBe(2020);
    expect(c.includeTags).toEqual(["Open World"]);
    expect(c.exclude).toContain("Horror");

    const result = filterGames(sample, c);
    expect(result.map((g) => g.id)).toEqual(["1"]);
    expect(formatRulesSummary(rules)).toContain("NOT tag = Horror");
  });
});
