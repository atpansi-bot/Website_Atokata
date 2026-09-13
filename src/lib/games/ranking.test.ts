import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { games, rankings, rankingCategories } from "../../data/games.ts";
import {
  compareGames,
  filterGames,
  overallRanking,
  pointsForRank,
  rankInCategory,
  rankingTable,
  scoreGame,
} from "./ranking.ts";

describe("ranking math", () => {
  it("gives 9 points to rank 1 and 1 point to rank 9", () => {
    assert.equal(pointsForRank(1), 9);
    assert.equal(pointsForRank(9), 1);
    assert.equal(pointsForRank(0), 0);
  });

  it("reads stored ranks instead of inventing them", () => {
    assert.equal(rankInCategory("elden-ring", "gameplay"), 1);
    assert.equal(rankInCategory("persona-5-royal", "story"), 1);
    assert.equal(rankInCategory("expedition-33", "graphics"), 1);
  });

  it("keeps every game in every category list", () => {
    for (const category of rankingCategories) {
      assert.equal(rankings[category.id].length, games.length);
      const unique = new Set(rankings[category.id]);
      assert.equal(unique.size, games.length);
    }
  });

  it("computes overall as weighted borda", () => {
    const elden = scoreGame("elden-ring");
    let expected = 0;
    for (const category of rankingCategories) {
      expected += pointsForRank(rankInCategory("elden-ring", category.id)) * category.weight;
    }
    assert.equal(elden.total, expected);
    const overall = overallRanking();
    assert.equal(overall.length, games.length);
    for (let i = 1; i < overall.length; i += 1) {
      assert.ok(overall[i - 1].total >= overall[i].total);
    }
  });

  it("sorts a category by stored rank", () => {
    const table = rankingTable("story");
    assert.equal(table[0].slug, "persona-5-royal");
    assert.equal(table[0].ranks.story, 1);
  });

  it("compares two games from the dataset", () => {
    const result = compareGames("elden-ring", "persona-5-royal");
    assert.equal(result.left.ranks.gameplay, 1);
    assert.equal(result.right.ranks.story, 1);
    assert.equal(result.rows.length, 6);
  });

  it("filters by title and studio", () => {
    const fromsoft = filterGames("fromsoft");
    assert.equal(fromsoft.length, 1);
    assert.equal(fromsoft[0].slug, "elden-ring");
    assert.ok(filterGames("zzz-unknown").length === 0);
  });
});
