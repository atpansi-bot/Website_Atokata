import test from "node:test";
import assert from "node:assert/strict";
import { resolveGuideGameReference } from "./guide-relations.mjs";

const games = [
  { id: "elden-ring", slug: "elden-ring", title: "Elden Ring" },
  { id: "botw", slug: "zelda-breath-of-the-wild", title: "The Legend of Zelda: Breath of the Wild" },
  { id: "re4-remake", slug: "resident-evil-4-remake", title: "Resident Evil 4 (Remake)" },
];

test("resolves legacy game_id values to public slugs", () => {
  assert.deepEqual(
    resolveGuideGameReference({ game_id: "botw" }, games),
    { slug: "zelda-breath-of-the-wild", title: "The Legend of Zelda: Breath of the Wild" },
  );
  assert.deepEqual(
    resolveGuideGameReference({ game_id: "re4-remake" }, games),
    { slug: "resident-evil-4-remake", title: "Resident Evil 4 (Remake)" },
  );
});

test("accepts canonical gameSlug values and preserves a safe unresolved reference", () => {
  assert.deepEqual(
    resolveGuideGameReference({ gameSlug: "elden-ring" }, games),
    { slug: "elden-ring", title: "Elden Ring" },
  );
  assert.deepEqual(
    resolveGuideGameReference({ game_id: "missing-game", gameTitle: "Unmatched" }, games),
    { slug: "missing-game", title: "Unmatched" },
  );
});

test("returns an empty relation when a guide has no game reference", () => {
  assert.deepEqual(resolveGuideGameReference({ slug: "general-guide" }, games), {
    slug: "",
    title: "",
  });
});
