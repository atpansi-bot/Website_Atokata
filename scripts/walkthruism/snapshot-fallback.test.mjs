import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  saveValidatedSnapshot,
  loadValidatedSnapshot,
  writeFreshnessMetadata,
} from "./snapshot-manager.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

let originalSnapshot = null;
let originalPublicSnapshot = null;
let originalFreshness = null;

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

before(async () => {
  const sPath = join(root, "src/data/walkthruism/snapshots/last-known-valid.json");
  const pubPath = join(root, "public/walkthruism/data/snapshots/last-known-valid.json");
  const fPath = join(root, "public/walkthruism/data/freshness.json");
  if (await exists(sPath)) originalSnapshot = await readFile(sPath, "utf8");
  if (await exists(pubPath)) originalPublicSnapshot = await readFile(pubPath, "utf8");
  if (await exists(fPath)) originalFreshness = await readFile(fPath, "utf8");
});

after(async () => {
  const sPath = join(root, "src/data/walkthruism/snapshots/last-known-valid.json");
  const pubPath = join(root, "public/walkthruism/data/snapshots/last-known-valid.json");
  const fPath = join(root, "public/walkthruism/data/freshness.json");
  if (originalSnapshot) await writeFile(sPath, originalSnapshot, "utf8");
  if (originalPublicSnapshot) await writeFile(pubPath, originalPublicSnapshot, "utf8");
  if (originalFreshness) await writeFile(fPath, originalFreshness, "utf8");
});

test("Snapshot Manager - saveValidatedSnapshot saves valid snapshot and freshness marker", async () => {
  const sampleGames = [
    {
      id: "test-game-1",
      slug: "test-game-1",
      title: "Test Game 1",
      release_year: 2024,
      developer: "Test Dev",
      publisher: "Test Pub",
      summary: "A valid test game.",
    },
    {
      id: "test-game-2",
      slug: "test-game-2",
      title: "Test Game 2",
      release_year: 2023,
      developer: "Test Dev 2",
      publisher: "Test Pub 2",
      summary: "Another valid test game.",
    },
  ];

  const res = await saveValidatedSnapshot({
    games: sampleGames,
    guides: [{ id: "guide-1", slug: "guide-1", title: "Guide 1" }],
    genres: [{ id: "action", name: "Action" }],
    platforms: [{ id: "pc", name: "PC" }],
    source: "unit-test",
    stages: { sourceUpdatedAt: "2026-12-10T12:00:00.000Z" },
  });

  assert.equal(res.ok, true);
  assert.equal(res.metadata.status, "valid");
  assert.equal(res.metadata.freshness, "live");
  assert.equal(res.metadata.isSnapshotFallback, false);
  assert.equal(res.metadata.itemCounts.games, 2);

  // Check snapshot files on disk
  const snapshotPath = join(root, "src/data/walkthruism/snapshots/last-known-valid.json");
  const raw = await readFile(snapshotPath, "utf8");
  const parsed = JSON.parse(raw);
  assert.equal(parsed.metadata.status, "valid");
  assert.equal(parsed.data.games.length, 2);
  assert.equal(parsed.data.games[0].title, "Test Game 1");

  // Check freshness.json
  const freshnessPath = join(root, "public/walkthruism/data/freshness.json");
  const freshnessRaw = await readFile(freshnessPath, "utf8");
  const freshness = JSON.parse(freshnessRaw);
  assert.equal(freshness.freshness, "live");
  assert.equal(freshness.isSnapshotFallback, false);
  assert.equal(freshness.sourceStatus, "ok");
  assert.ok(freshness.generatedAt, "freshness must contain generatedAt");
  assert.ok(freshness.sourceUpdatedAt, "freshness must contain sourceUpdatedAt");
  assert.ok(freshness.datasetVersion, "freshness must contain datasetVersion");
  assert.ok(parsed.metadata.generatedAt, "snapshot metadata must contain generatedAt");
  assert.ok(parsed.metadata.sourceUpdatedAt, "snapshot metadata must contain sourceUpdatedAt");
  assert.ok(parsed.metadata.datasetVersion, "snapshot metadata must contain datasetVersion");
});

test("Snapshot Manager - labels old source timestamps as stale instead of live", async () => {
  const sampleGames = [{
    id: "stale-test-game",
    slug: "stale-test-game",
    title: "Stale Test Game",
  }];
  const result = await saveValidatedSnapshot({
    games: sampleGames,
    source: "unit-test",
    stages: { sourceUpdatedAt: "2026-09-25T00:00:00.000Z" },
  });

  assert.equal(result.ok, true);
  assert.equal(result.metadata.freshness, "stale");
  const freshnessPath = join(root, "public/walkthruism/data/freshness.json");
  const freshness = JSON.parse(await readFile(freshnessPath, "utf8"));
  assert.equal(freshness.freshness, "stale");
  assert.equal(freshness.sourceStatus, "stale");
});

test("Snapshot Manager - saveValidatedSnapshot rejects empty or fake/invalid games", async () => {
  // Empty games array
  const emptyRes = await saveValidatedSnapshot({ games: [] });
  assert.equal(emptyRes.ok, false);

  // Non-array
  const nonArrayRes = await saveValidatedSnapshot({ games: null });
  assert.equal(nonArrayRes.ok, false);

  // Invalid records without id/slug or title
  const invalidRes = await saveValidatedSnapshot({
    games: [{ something: "else" }],
  });
  assert.equal(invalidRes.ok, false);
});

test("Snapshot Manager - loadValidatedSnapshot handles offline source and marks freshness metadata", async () => {
  const result = await loadValidatedSnapshot("test: upstream offline simulation");
  assert.ok(result, "Should load valid snapshot");
  assert.ok(result.games.length > 0, "Should have real games from snapshot");
  assert.equal(result.freshness.freshness, "snapshot-fallback");
  assert.equal(result.freshness.isSnapshotFallback, true);
  assert.equal(result.freshness.sourceStatus, "unavailable");
  assert.ok(result.freshness.snapshotTimestamp, "Must contain snapshotTimestamp");
  assert.ok(
    result.freshness.warning.includes("Upstream source is offline"),
    "Must contain descriptive warning",
  );
  // Verify NO fictitious data: every game must have slug & title
  for (const g of result.games) {
    assert.ok(g.slug, "Game must have slug");
    assert.ok(g.title, "Game must have real title");
  }
});

test("Snapshot Manager - writeFreshnessMetadata correctly persists status", async () => {
  const meta = {
    freshness: "snapshot-fallback",
    isSnapshotFallback: true,
    sourceStatus: "unavailable",
    primarySource: "snapshot",
    lastCheckedAt: new Date().toISOString(),
    snapshotTimestamp: "2026-09-15T00:00:00.000Z",
    itemCounts: { games: 10, guides: 5, genres: 4, platforms: 3, characters: 2 },
    warning: "Simulated offline condition",
  };

  await writeFreshnessMetadata(meta);

  const freshnessPath = join(root, "public/walkthruism/data/freshness.json");
  const readMeta = JSON.parse(await readFile(freshnessPath, "utf8"));
  assert.equal(readMeta.freshness, "snapshot-fallback");
  assert.equal(readMeta.isSnapshotFallback, true);
  assert.equal(readMeta.warning, "Simulated offline condition");
  assert.ok(readMeta.generatedAt, "readMeta must have generatedAt");
  assert.equal("sourceUpdatedAt" in readMeta, true, "readMeta must retain the sourceUpdatedAt field");
  assert.equal(readMeta.sourceUpdatedAt, null, "unknown source timestamp must remain null");
  assert.ok(readMeta.datasetVersion, "readMeta must have datasetVersion");
});

test("Data Freshness - static datasets persist generatedAt, sourceUpdatedAt, and datasetVersion", async () => {
  const statsPath = join(root, "public/walkthruism/data/stats.json");
  const stats = JSON.parse(await readFile(statsPath, "utf8"));
  assert.ok(stats.generatedAt, "stats.json must contain generatedAt");
  assert.equal("sourceUpdatedAt" in stats, true, "stats.json must contain the sourceUpdatedAt field even when unknown");
  assert.ok(stats.datasetVersion, "stats.json must contain datasetVersion");

  const freshnessPath = join(root, "public/walkthruism/data/freshness.json");
  const freshness = JSON.parse(await readFile(freshnessPath, "utf8"));
  assert.ok(freshness.generatedAt, "freshness.json must contain generatedAt");
  assert.equal("sourceUpdatedAt" in freshness, true, "freshness.json must contain the sourceUpdatedAt field even when unknown");
  assert.ok(freshness.datasetVersion, "freshness.json must contain datasetVersion");
});
