import test from "node:test";
import assert from "node:assert/strict";
import { DATASET_VERSION, CURRENT_DATASET_CYCLE, formatDatasetVersion, isValidDatasetVersion } from "../../src/lib/attribution/versioning.ts";

test("accepts a year-month and deterministic revision dataset version", () => {
  assert.equal(isValidDatasetVersion("2026.12.a1b2c3d4e5f6"), true);
  assert.equal(isValidDatasetVersion("2026.01.local"), true);
  assert.equal(isValidDatasetVersion("2026.13.abcdef"), false);
  assert.equal(isValidDatasetVersion("26.12.abcdef"), false);
  assert.equal(isValidDatasetVersion("2026.12"), false);
  assert.equal(isValidDatasetVersion(null), false);
});

test("derives the cycle and revision from the generated catalog version", () => {
  assert.match(DATASET_VERSION, /^\d{4}\.(0[1-9]|1[0-2])\.[a-zA-Z0-9_-]+$/);
  assert.equal(CURRENT_DATASET_CYCLE, DATASET_VERSION.split(".").slice(0, 2).join("."));
  assert.equal(formatDatasetVersion().startsWith(CURRENT_DATASET_CYCLE + "."), true);
});

test("sanitizes externally supplied revision strings", () => {
  assert.equal(formatDatasetVersion("release/2026.12!"), CURRENT_DATASET_CYCLE + ".release202612");
});
