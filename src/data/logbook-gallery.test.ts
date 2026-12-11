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

describe("Instagram artwork archive and year filtering", () => {
  it("contains only source-linked public posts from the dedicated art account", () => {
    const all = filterGalleryArtworks({});
    assert.equal(all.length, 12);
    assert.ok(all.every((item) => item.sourceUrl.startsWith("https://www.instagram.com/p/")));
    assert.ok(all.every((item) => item.id.startsWith("atart-")));
    assert.ok(all.every((item) => !("imagePath" in item)));
  });

  it("filters the source archive by year and resolves the original post", () => {
    assert.deepEqual(listGalleryYears(), ["2021", "2020"]);

    const posts2021 = filterGalleryArtworks({ medium: "Arsip Instagram", year: "2021" });
    assert.equal(posts2021.length, 5);

    const posts2020 = filterGalleryArtworks({ medium: "Arsip Instagram", year: "2020" });
    assert.equal(posts2020.length, 7);

    const firstPost = getGalleryArtwork("atart-coc6pvghlmd");
    assert.equal(firstPost?.sourceUrl, "https://www.instagram.com/p/COC6pVGHlmd/");
    assert.equal(firstPost?.publishedAt, "2021-04-24");
  });
});
