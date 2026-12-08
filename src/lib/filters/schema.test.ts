import test from "node:test";
import assert from "node:assert/strict";
import {
  generateFilterDefinitions,
  applyFilterDefinitions,
  type DatasetItem,
} from "./schema.ts";

test("Schema Filter - generates definitions dynamically from dataset items", () => {
  const sampleItems: DatasetItem[] = [
    {
      id: "elden-ring",
      title: "Elden Ring",
      platforms: ["PC", "PlayStation 5", "Xbox Series X/S"],
      genres: ["Action RPG", "Open World"],
      developer: "FromSoftware",
      publisher: "Bandai Namco",
      engine: "Proprietary",
      status: "released",
      ratingScore: 96,
      tags: ["Dark Fantasy", "Soulslike"],
    },
    {
      id: "hades",
      title: "Hades",
      platforms: ["PC", "Nintendo Switch", "PlayStation 5"],
      genres: ["Roguelike", "Action"],
      developer: "Supergiant Games",
      publisher: "Supergiant Games",
      engine: "Custom Engine",
      status: "released",
      ratingScore: 93,
      tags: ["Mythology", "Indie"],
    },
  ];

  const definitions = generateFilterDefinitions(sampleItems);
  assert.ok(definitions.length >= 6);

  // Search filter check
  const searchFilter = definitions.find((d) => d.id === "search");
  assert.ok(searchFilter);
  assert.equal(searchFilter.kind, "search");

  // Platform filter check
  const platformFilter = definitions.find((d) => d.id === "platform");
  assert.ok(platformFilter);
  assert.ok(platformFilter.options && platformFilter.options.length >= 3);
  assert.ok(platformFilter.options.some((o) => o.value === "PC"));

  // Developer filter check
  const devFilter = definitions.find((d) => d.id === "developer");
  assert.ok(devFilter);
  assert.ok(devFilter.options?.some((o) => o.value === "FromSoftware"));

  // Rating Min check
  const ratingFilter = definitions.find((d) => d.id === "ratingMin");
  assert.ok(ratingFilter);
  assert.equal(ratingFilter.kind, "range");
});

test("Schema Filter - generates game-specific filters only when game capabilities support them", () => {
  const sampleItems: DatasetItem[] = [
    { id: "char-1", name: "Tarnished", platform: "Elden Ring", weapon: "Moonveil" },
  ];

  // Elden Ring has weapons & classes & bosses, but no elements/banners
  const eldenFilters = generateFilterDefinitions(sampleItems, "elden-ring");
  const eldenGameSpecific = eldenFilters.filter((f) => f.group === "game-specific");
  assert.ok(eldenGameSpecific.some((f) => f.id === "weapon"));
  assert.ok(eldenGameSpecific.some((f) => f.id === "class"));
  assert.ok(!eldenGameSpecific.some((f) => f.id === "element")); // Elden Ring does not have elements capability

  // Honkai Star Rail has elements and banners
  const starRailFilters = generateFilterDefinitions(sampleItems, "honkai-star-rail");
  const starRailSpecific = starRailFilters.filter((f) => f.group === "game-specific");
  assert.ok(starRailSpecific.some((f) => f.id === "element"));
  assert.ok(starRailSpecific.some((f) => f.id === "banner"));
});

test("Schema Filter - applyFilterDefinitions filters items accurately according to criteria", () => {
  const sampleItems: DatasetItem[] = [
    { id: "1", title: "Elden Ring", developer: "FromSoftware", ratingScore: 96, platform: "PC" },
    { id: "2", title: "Hades", developer: "Supergiant Games", ratingScore: 93, platform: "PC" },
    { id: "3", title: "Celeste", developer: "Maddy Makes Games", ratingScore: 91, platform: "Nintendo Switch" },
  ];

  const defs = generateFilterDefinitions(sampleItems);

  // Filter by search query
  const searchResult = applyFilterDefinitions(sampleItems, { search: "Hades" }, defs);
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0]?.title, "Hades");

  // Filter by ratingMin
  const ratingResult = applyFilterDefinitions(sampleItems, { ratingMin: 94 }, defs);
  assert.equal(ratingResult.length, 1);
  assert.equal(ratingResult[0]?.title, "Elden Ring");

  // Filter by platform
  const pcResult = applyFilterDefinitions(sampleItems, { platform: "PC" }, defs);
  assert.equal(pcResult.length, 2);
});
