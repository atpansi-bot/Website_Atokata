import test from "node:test";
import assert from "node:assert/strict";
import { parseGoogleSheetsCsv } from "./data-fetch.mjs";

test("data fetch maps Google Sheets CSV headers into canonical game records", () => {
  const csv = [
    '"Metacritic","Title","Release Year","Slug","Genres","Platforms"',
    '96,"Elden Ring",2022,"elden-ring","Action, RPG","PC; PS5"',
    '90,"Hollow Knight",2017,"hollow-knight","Metroidvania","PC; Switch"',
  ].join("\n");

  const games = parseGoogleSheetsCsv(csv);
  assert.equal(games.length, 2);
  assert.equal(games[0].title, "Elden Ring");
  assert.equal(games[0].release_year, 2022);
  assert.equal(games[0].metacritic, 96);
  assert.deepEqual(games[0].genres, ["Action", "RPG"]);
  assert.deepEqual(games[0].platforms, ["PC", "PS5"]);
  assert.equal(games[1].slug, "hollow-knight");
});
