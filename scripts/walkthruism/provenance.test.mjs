import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCatalogProvenance } from "../../src/lib/walkthruism/provenance.ts";

test("normalizes the catalog lineage without inventing missing timestamps", () => {
  assert.deepEqual(
    normalizeCatalogProvenance({
      generatedAt: "2026-12-20T23:19:55.656Z",
      sourceUpdatedAt: "2026-12-11T00:00:00.000Z",
      datasetVersion: "2026.12.07087c189d89",
      ingestionSource: "github-json",
      freshness: "live",
      sourceStatus: "ok",
      freshnessWindowDays: 30,
      isSnapshotFallback: false,
    }),
    {
      generatedAt: "2026-12-20T23:19:55.656Z",
      sourceUpdatedAt: "2026-12-11T00:00:00.000Z",
      datasetVersion: "2026.12.07087c189d89",
      ingestionSource: "github-json",
      freshness: "live",
      sourceStatus: "ok",
      freshnessWindowDays: 30,
      isSnapshotFallback: false,
      freshnessWarning: null,
      completeGameRecords: null,
      totalGames: null,
      gameCompletenessPercent: null,
      ratedGames: null,
      totalRatings: null,
      guidesWithReferences: null,
      totalGuides: null,
    },
  );
});

test("preserves unavailable source dates as null and only marks explicit snapshot fallbacks", () => {
  const result = normalizeCatalogProvenance({
    generatedAt: "2026-12-20",
    isSnapshotFallback: "false",
  });
  assert.equal(result?.sourceUpdatedAt, null);
  assert.equal(result?.isSnapshotFallback, false);
  assert.equal(result?.freshnessWindowDays, null);
  assert.equal(result?.freshnessWarning, null);
});

test("rejects empty and malformed provenance records", () => {
  assert.equal(normalizeCatalogProvenance(null), null);
  assert.equal(normalizeCatalogProvenance([]), null);
  assert.equal(normalizeCatalogProvenance({}), null);
  assert.equal(normalizeCatalogProvenance({ freshnessWindowDays: -2 }), null);
});

test("maps the build freshness manifest's primary source to the visible lineage", () => {
  const result = normalizeCatalogProvenance({
    generatedAt: "2026-12-21T01:37:13.595Z",
    sourceUpdatedAt: "2026-12-11T00:00:00.000Z",
    datasetVersion: "2026.12.07087c189d89",
    freshness: "live",
    sourceStatus: "ok",
    primarySource: "github-json",
    freshnessWindowDays: 30,
    isSnapshotFallback: false,
    warning: null,
    dataQuality: {
      games: { total: 65, completeRecords: 65, completePercent: 100 },
      optionalFields: { metacritic: { available: 60, unavailable: 5 } },
      guides: { total: 11, withReferences: 3 },
    },
  });
  assert.equal(result?.completeGameRecords, 65);
  assert.equal(result?.totalGames, 65);
  assert.equal(result?.gameCompletenessPercent, 100);
  assert.equal(result?.ratedGames, 60);
  assert.equal(result?.totalRatings, 65);
  assert.equal(result?.guidesWithReferences, 3);
  assert.equal(result?.totalGuides, 11);
  assert.equal(result?.freshness, "live");
  assert.equal(result?.sourceStatus, "ok");
  assert.equal(result?.ingestionSource, "github-json");
  assert.equal(result?.freshnessWindowDays, 30);
});

test("retains snapshot fallback warnings as provenance, not as a live source date", () => {
  const result = normalizeCatalogProvenance({
    generatedAt: "2026-12-21T01:37:13.595Z",
    sourceUpdatedAt: null,
    datasetVersion: "snapshot-10g",
    freshness: "snapshot-fallback",
    sourceStatus: "unavailable",
    primarySource: "snapshot",
    isSnapshotFallback: true,
    warning: "Primary source unavailable.",
  });
  assert.equal(result?.sourceUpdatedAt, null);
  assert.equal(result?.freshness, "snapshot-fallback");
  assert.equal(result?.isSnapshotFallback, true);
  assert.equal(result?.freshnessWarning, "Primary source unavailable.");
});
