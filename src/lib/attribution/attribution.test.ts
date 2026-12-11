import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DATASET_VERSION,
  CURRENT_DATASET_CYCLE,
  formatDatasetVersion,
  isValidDatasetVersion,
  getDatasetVersion,
} from "./versioning.ts";
import {
  isValidAttribution,
  createDefaultDisclaimer,
  type ExternalSourceAttribution,
  type LegalContentMetadata,
} from "./schema.ts";
import { getEntityLegalMetadata, KNOWN_LEGAL_METADATA } from "../../data/attribution.ts";
import { withDatasetVersion } from "../walkthruism/data-loader.ts";

test("Dataset Versioning - follows the generated cycle and content revision", () => {
  assert.ok(isValidDatasetVersion(DATASET_VERSION), `Expected ${DATASET_VERSION} to match YYYY.MM.revision`);
  assert.equal(getDatasetVersion(), DATASET_VERSION);
  assert.equal(formatDatasetVersion("18"), `${CURRENT_DATASET_CYCLE}.18`);
  assert.equal(formatDatasetVersion(65), `${CURRENT_DATASET_CYCLE}.65`);
  assert.equal(isValidDatasetVersion("2026.09.1"), true);
  assert.equal(isValidDatasetVersion("2026.09.build-65g"), true);
  assert.equal(isValidDatasetVersion("v1.0.0"), false);
  assert.equal(isValidDatasetVersion("2025.01.1"), true);
});

test("Source Attribution - validates mandatory attribution attributes", () => {
  const validAttr: ExternalSourceAttribution = {
    source: "Community Wiki",
    sourceUrl: "https://eldenring.wiki.fextralife.com",
    sourceUpdatedAt: "2026-09-20T00:00:00Z",
    confidence: "community",
    isOfficial: false,
  };
  assert.equal(isValidAttribution(validAttr), true);

  const missingUrl = {
    source: "Community Wiki",
    sourceUpdatedAt: "2026-09-20T00:00:00Z",
    confidence: "community",
    isOfficial: false,
  };
  assert.equal(isValidAttribution(missingUrl), false);

  const invalidUrl = {
    source: "Community Wiki",
    sourceUrl: "not-a-valid-url",
    sourceUpdatedAt: "2026-09-20T00:00:00Z",
    confidence: "community",
    isOfficial: false,
  };
  assert.equal(isValidAttribution(invalidUrl), false);
});

test("Source Attribution - distinguishes community from official sources without false claims", () => {
  const erMeta = getEntityLegalMetadata("elden-ring", "game");
  assert.equal(erMeta.sourceAttribution.isOfficial, false, "Community wiki must not be claimed as official");
  assert.equal(erMeta.sourceAttribution.confidence, "community");
  assert.ok(erMeta.sourceAttribution.sourceUrl.startsWith("https://"));
  assert.ok(erMeta.sourceAttribution.sourceUpdatedAt);
  assert.ok(erMeta.copyrightHolder.includes("FromSoftware"));
  assert.ok(erMeta.officialWebsite.startsWith("https://"));
  assert.ok(erMeta.disclaimer.includes("tidak mengklaim kepemilikan"));

  const hadesMeta = getEntityLegalMetadata("hades", "game");
  assert.equal(hadesMeta.sourceAttribution.isOfficial, false);
  assert.ok(hadesMeta.copyrightHolder.includes("Supergiant Games"));
});

test("Legal / Content Handling - creates valid legal disclaimer and handles fallback entities", () => {
  const disclaimer = createDefaultDisclaimer("Bandai Namco", false);
  assert.ok(disclaimer.includes("Bandai Namco"));
  assert.ok(disclaimer.includes("tidak mengklaim kepemilikan"));

  const unknownMeta = getEntityLegalMetadata("some-unknown-game", "game");
  assert.ok(unknownMeta);
  assert.equal(unknownMeta.entitySlug, "some-unknown-game");
  assert.ok(unknownMeta.disclaimer.includes("tidak mengklaim kepemilikan"));
  assert.equal(unknownMeta.sourceAttribution.isOfficial, false);
});

test("Caching - withDatasetVersion appends ?v= parameter correctly", () => {
  const rawUrl = "/walkthruism/data/games/a-m.json";
  const versioned = withDatasetVersion(rawUrl);
  assert.ok(versioned.includes(`?v=${DATASET_VERSION}`));

  // Does not double append
  const doubleCall = withDatasetVersion(versioned);
  assert.equal(doubleCall, versioned);

  const existingQuery = "/api/data?filter=abc";
  const versionedQuery = withDatasetVersion(existingQuery);
  assert.ok(versionedQuery.includes("&v="));
});
