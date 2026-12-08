import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filterLabItems, labItems, listLabYears } from "./lab.ts";
import { galleryArtworks } from "./gallery.ts";
import { projects } from "./projects.ts";

describe("lab sandbox filtering and maker context notes", () => {
  it("filters lab items accurately by kind and year", () => {
    const tools = filterLabItems({ kind: "tool" });
    const sketches = filterLabItems({ kind: "sketch" });
    const notes = filterLabItems({ kind: "note" });

    assert.ok(tools.length >= 4);
    assert.ok(sketches.length >= 3);
    assert.ok(notes.length >= 2);
    assert.equal(tools.length + sketches.length + notes.length, labItems.length);

    const year2025 = filterLabItems({ year: "2025" });
    assert.ok(year2025.every((item) => item.year === "2025"));
    assert.deepEqual(listLabYears(), ["2026", "2025"]);
  });

  it("ensures every project, artwork, and lab entry has complete 3-part maker context notes", () => {
    for (const p of projects) {
      assert.ok(p.contextNote.why && p.contextNote.challenge && p.contextNote.favorite);
      assert.ok(p.contextNoteEn.why && p.contextNoteEn.challenge && p.contextNoteEn.favorite);
    }

    for (const art of galleryArtworks) {
      assert.ok(art.contextNote.why && art.contextNote.challenge && art.contextNote.favorite);
      assert.ok(art.contextNoteEn.why && art.contextNoteEn.challenge && art.contextNoteEn.favorite);
    }

    for (const item of labItems) {
      assert.ok(item.contextNote.why && item.contextNote.challenge && item.contextNote.favorite);
      assert.ok(item.contextNoteEn.why && item.contextNoteEn.challenge && item.contextNoteEn.favorite);
    }
  });
});
