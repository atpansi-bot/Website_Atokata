import { describe, expect, it } from "vitest";
import {
  criteriaToSearch,
  searchToCriteria,
  validateFilterSearch,
  parseSearchParamsString,
  serializeFilterSearch,
} from "./url";

describe("URL query engine", () => {
  it("round-trips a full criteria set", () => {
    const search = criteriaToSearch({
      includeGenres: ["rpg", "action", "rpg"],
      genreMode: "and",
      platform: "PC",
      ratingMin: 80,
      releaseYearMin: 2020,
      includeTags: ["Open World"],
      exclude: ["Horror", "horror"],
      sort: "rating-desc",
    });
    expect(search.genre).toBe("rpg,action");
    expect(search.exclude).toBe("Horror");
    const c = searchToCriteria(search);
    expect(c.includeGenres).toEqual(["rpg", "action"]);
    expect(c.exclude).toEqual(["Horror"]);
    expect(c.ratingMin).toBe(80);
  });

  it("ignores invalid parameters", () => {
    const v = validateFilterSearch({
      genre: "rpg",
      yearMin: "not-a-year",
      ratingMin: "999",
      status: "nope",
      genreMode: "xor",
      evil: "drop-me",
      sort: "not-a-sort-mode-zzzz",
    } as Record<string, unknown>);
    expect(v.genre).toBe("rpg");
    expect(v.yearMin).toBeUndefined();
    expect(v.ratingMin).toBeUndefined();
    expect(v.status).toBeUndefined();
    expect(v.genreMode).toBeUndefined();
    expect((v as { evil?: string }).evil).toBeUndefined();
  });

  it("merges duplicate query keys", () => {
    const v = parseSearchParamsString("genre=rpg&genre=action&tag=open-world");
    expect(v.genre).toBe("rpg,action");
    expect(v.tag).toBe("open-world");
  });

  it("serialize is stable", () => {
    const a = validateFilterSearch({ q: "elden", platform: "pc" });
    const b = validateFilterSearch({ platform: "pc", q: "elden" });
    expect(serializeFilterSearch(a)).toBe(serializeFilterSearch(b));
  });
});
