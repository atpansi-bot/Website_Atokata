import test from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { resolveGameSources } from "./orchestrator.ts";

const root = process.cwd();

test("Orchestrator - resolveGameSources returns valid games and freshness metadata", async () => {
  const report = await resolveGameSources(root);

  assert.ok(report.primary, "Must have primary adapter result");
  assert.ok(report.games.length > 0, "Must resolve non-empty games");
  assert.ok(report.freshness, "Must include freshness metadata");

  assert.ok(
    ["live", "snapshot-fallback"].includes(report.freshness.freshness),
    `Freshness must be live or snapshot-fallback, got: ${report.freshness.freshness}`,
  );

  // Invariant: Never generate fictitious data
  for (const game of report.games) {
    assert.ok(game.slug && game.title, "Games must have real slug and title");
    assert.notEqual(game.title.trim(), "", "Title cannot be empty");
  }

  if (report.freshness.isSnapshotFallback) {
    assert.equal(report.freshness.sourceStatus, "unavailable");
    assert.ok(report.freshness.snapshotTimestamp, "Snapshot timestamp required on fallback");
    assert.ok(report.freshness.warning, "Warning message required on fallback");
  }
});
