import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  filterLogbookEntries,
  getLogbookEntry,
  listLogbookYears,
  logbookEntries,
} from "./logbook.ts";
import {
  filterGalleryArtworks,
  getGalleryArtwork,
  listGalleryYears,
} from "./gallery.ts";

describe("logbook filtering and lookup", () => {
  it("excludes archived entries by default and reveals them when requested", () => {
    const activeOnly = filterLogbookEntries({});
    const withArchive = filterLogbookEntries({ includeArchived: true });
    assert.ok(activeOnly.every((item) => !item.archived));
    assert.ok(withArchive.length > activeOnly.length);
    assert.equal(withArchive.length, logbookEntries.length);
  });

  it("filters by category and year accurately", () => {
    const codeEntries = filterLogbookEntries({ category: "Kode", includeArchived: true });
    assert.ok(codeEntries.length >= 2);
    assert.ok(codeEntries.every((item) => item.category === "Kode"));

    const year2024 = filterLogbookEntries({ year: "2024", includeArchived: true });
    assert.equal(year2024.length, 1);
    assert.equal(year2024[0]?.slug, "arsip-catatan-stasiun-hujan-2024");
  });

  it("lists years in descending order and resolves entries by slug", () => {
    const years = listLogbookYears();
    assert.deepEqual(years, ["2026", "2025", "2024"]);
    const found = getLogbookEntry("catatan-rute-pesisir-menjelang-senja");
    assert.ok(found);
    assert.equal(found?.category, "Perjalanan");
  });
});

describe("gallery archive and year filtering", () => {
  it("hides archived artworks by default and shows them when toggled", () => {
    const active = filterGalleryArtworks({});
    const all = filterGalleryArtworks({ includeArchived: true });
    assert.equal(active.length, 3);
    assert.equal(all.length, 4);
  });

  it("filters artworks by medium and year", () => {
    const years = listGalleryYears();
    assert.deepEqual(years, ["2026", "2025", "2024"]);

    const pixelActive = filterGalleryArtworks({ medium: "Pixel Art", includeArchived: false });
    assert.equal(pixelActive.length, 1);
    assert.equal(pixelActive[0]?.id, "study-desk");

    const pixelAll = filterGalleryArtworks({ medium: "Pixel Art", includeArchived: true });
    assert.equal(pixelAll.length, 2);
    assert.ok(getGalleryArtwork("night-vending")?.archived);
  });
});
