import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { levenshtein, searchItems } from "./index.ts";

describe("search", () => {
  it("finds exact and partial titles", () => {
    const github = searchItems("github");
    assert.ok(github.some((hit) => hit.id === "social-github"));
    const walk = searchItems("walkthru");
    assert.ok(walk.some((hit) => hit.title === "Walkthruism"));
  });

  it("tolerates a small typo", () => {
    assert.ok(levenshtein("elden", "eldin") <= 2);
    const hits = searchItems("eldin ring");
    assert.ok(hits.some((hit) => hit.title === "Elden Ring"));
  });

  it("filters by category", () => {
    const onlyGames = searchItems("persona", { category: "game" });
    assert.ok(onlyGames.every((hit) => hit.category === "game"));
  });
});
