import test from "node:test";
import assert from "node:assert/strict";
import {
  compareGames,
  compareCharacters,
  compareWeapons,
  getComparison,
} from "./comparison.ts";

test("Comparison - Game vs Game compares metadata, ratings, platforms, and guides", () => {
  const result = compareGames("elden-ring", "hades");
  assert.ok(result);
  assert.equal(result.type, "game");
  assert.equal(result.entityA.title, "Elden Ring");
  assert.equal(result.entityB.title, "Hades");

  // Verify attributes
  assert.ok(result.attributes.length >= 8);
  const ratingAttr = result.attributes.find((a) => a.label.includes("Rating"));
  assert.ok(ratingAttr);
  assert.ok(ratingAttr.valueA);
  assert.ok(ratingAttr.valueB);
});

test("Comparison - Character vs Character compares role, element, weapons, and builds", () => {
  const result = compareCharacters("tarnished", "zagreus");
  assert.ok(result);
  assert.equal(result.type, "character");
  assert.equal(result.entityA.title, "Tarnished");
  assert.equal(result.entityB.title, "Zagreus");

  const weaponAttr = result.attributes.find((a) => a.label.includes("Senjata"));
  assert.ok(weaponAttr);
  assert.ok(weaponAttr.valueA);
  assert.ok(weaponAttr.valueB);
});

test("Comparison - Weapon vs Weapon compares type, attack, and passives", () => {
  const result = compareWeapons("moonveil", "rivers-of-blood");
  assert.ok(result);
  assert.equal(result.type, "weapon");
  assert.equal(result.entityA.title, "Moonveil");
  assert.equal(result.entityB.title, "Rivers of Blood");

  const atkAttr = result.attributes.find((a) => a.label.includes("Base Attack"));
  assert.ok(atkAttr);
  assert.ok(atkAttr.valueA);
  assert.ok(atkAttr.valueB);
});

test("Comparison - getComparison router handles invalid inputs safely", () => {
  const invalid = getComparison("game", "nonexistent-a", "nonexistent-b");
  assert.equal(invalid, null);
});
