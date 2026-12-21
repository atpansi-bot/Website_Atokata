import test from "node:test";
import assert from "node:assert/strict";
import {
  LIBRARY_BACKUP_SCHEMA,
  createLibraryBackup,
  mergeLibraryEntries,
  parseLibraryBackup,
  readLibraryStorage,
  removeLibraryEntry,
  updateLibraryEntry,
  writeLibraryStorage,
} from "./library.ts";

const base = {
  slug: "elden-ring",
  status: "planned" as const,
  addedAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

test("library status changes preserve the original added timestamp", () => {
  const first = updateLibraryEntry({}, "elden-ring", "planned", "2026-01-01T00:00:00.000Z");
  const next = updateLibraryEntry(first, "elden-ring", "playing", "2026-01-02T00:00:00.000Z");
  assert.equal(next["elden-ring"]?.addedAt, base.addedAt);
  assert.equal(next["elden-ring"]?.status, "playing");
  assert.equal(next["elden-ring"]?.updatedAt, "2026-01-02T00:00:00.000Z");
});

test("library rejects invalid slugs and statuses", () => {
  assert.throws(() => updateLibraryEntry({}, "../private", "planned"));
  assert.throws(() => updateLibraryEntry({}, "elden-ring", "unknown" as never));
});

test("removing an entry is immutable and safe for missing slugs", () => {
  const entries = { "elden-ring": base };
  const next = removeLibraryEntry(entries, "elden-ring");
  assert.deepEqual(next, {});
  assert.equal(entries["elden-ring"], base);
  assert.equal(removeLibraryEntry(entries, "missing"), entries);
});

test("local storage round-trips valid entries and ignores corrupt records", () => {
  const raw = writeLibraryStorage({ "elden-ring": base });
  assert.deepEqual(readLibraryStorage(raw), { "elden-ring": base });
  assert.deepEqual(readLibraryStorage(null), {});
  assert.deepEqual(readLibraryStorage("{broken"), {});
  assert.deepEqual(readLibraryStorage(JSON.stringify({
    schema: LIBRARY_BACKUP_SCHEMA,
    entries: [base, { ...base, slug: "../bad" }],
  })), { "elden-ring": base });
});

test("backup export/import preserves the library schema and records", () => {
  const entries = { "elden-ring": base };
  const backup = createLibraryBackup(entries, "2026-02-01T00:00:00.000Z");
  assert.deepEqual(parseLibraryBackup(backup), entries);
});

test("backup import rejects malformed documents, entries and oversized files", () => {
  assert.throws(() => parseLibraryBackup("{"));
  assert.throws(() => parseLibraryBackup(JSON.stringify({ schema: "wrong", entries: [] })));
  assert.throws(() => parseLibraryBackup(JSON.stringify({
    schema: LIBRARY_BACKUP_SCHEMA,
    entries: [{ ...base, status: "administrator" }],
  })));
  assert.throws(() => parseLibraryBackup("x".repeat(1_000_001)));
});

test("backup merge preserves other games and lets imported entries replace matching slugs", () => {
  const current = { "elden-ring": base, "hollow-knight": { ...base, slug: "hollow-knight" } };
  const incoming = { "elden-ring": { ...base, status: "completed" as const } };
  const merged = mergeLibraryEntries(current, incoming);
  assert.equal(merged["elden-ring"]?.status, "completed");
  assert.ok(merged["hollow-knight"]);
  assert.notEqual(merged, current);
});
