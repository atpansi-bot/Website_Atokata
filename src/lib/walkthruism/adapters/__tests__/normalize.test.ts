import { describe, expect, it } from "vitest";
import { normalizeGameRow, validateGameRows } from "../normalize";

describe("normalizeGameRow", () => {
  it("splits genres platforms", () => {
    const g = normalizeGameRow({
      id: "1",
      slug: "celeste",
      title: "Celeste",
      release_year: "2018",
      developer: "Maddy",
      genres: "Platformer|Indie",
      platforms: "PC|Switch",
    });
    expect(g.genres).toEqual(["Platformer", "Indie"]);
    expect(g.release_year).toBe(2018);
  });
});

describe("validateGameRows", () => {
  it("flags missing title", () => {
    const issues = validateGameRows([{ id: "a", slug: "a", release_year: 2020 }]);
    expect(issues.some((i) => i.includes("title"))).toBe(true);
  });
});
