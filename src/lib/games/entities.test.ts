import test from "node:test";
import assert from "node:assert/strict";
import {
  getResolvedGame,
  getResolvedCharacter,
  getResolvedBoss,
  getResolvedWeapon,
  getResolvedGuide,
  listAllCharacters,
  listAllBosses,
  listAllWeapons,
} from "./entities.ts";

test("Entities - Game Relationships: Related Games, Guides, Updates, DLC, Developers, Publishers", () => {
  const game = getResolvedGame("elden-ring");
  assert.ok(game);
  assert.equal(game.title, "Elden Ring");

  // Related Content
  assert.ok(game.relatedGames.length > 0, "Must have related games");
  assert.ok(game.developers.length > 0, "Must have developers");
  assert.ok(game.publishers.length > 0, "Must have publishers");
  assert.ok(game.guides.length > 0, "Must have guides");
  assert.ok(game.updates.length > 0, "Must have updates");
  assert.ok(game.dlc.length > 0, "Must have DLC");

  // Nonexistent game returns null (never generate detail page for nonexistent entity)
  const nonexistent = getResolvedGame("non-existent-game-slug-9999");
  assert.equal(nonexistent, null);
});

test("Entities - Character Relationships: Weapons, Materials, Bosses, Guides, Builds", () => {
  const tarnished = getResolvedCharacter("tarnished");
  assert.ok(tarnished);
  assert.equal(tarnished.name, "Tarnished");
  assert.equal(tarnished.gameSlug, "elden-ring");

  // Relationships
  assert.ok(tarnished.weapons.length > 0, "Character must have weapons");
  assert.ok(tarnished.materials.length > 0, "Character must have materials");
  assert.ok(tarnished.bosses.length > 0, "Character must have bosses");
  assert.ok(tarnished.guides.length > 0, "Character must have guides");
  assert.ok(tarnished.builds.length > 0, "Character must have builds");

  // Verify all linked weapons exist in registry
  for (const w of tarnished.weapons) {
    const resolvedWeapon = getResolvedWeapon(w.slug);
    assert.ok(resolvedWeapon, `Linked weapon '${w.slug}' must exist`);
  }

  // Nonexistent character returns null
  assert.equal(getResolvedCharacter("nonexistent-character-123"), null);
});

test("Entities - Boss Relationships: Stages, Drops, Guides, Characters, Mechanics", () => {
  const margit = getResolvedBoss("margit-the-fell-omen");
  assert.ok(margit);
  assert.equal(margit.name, "Margit, the Fell Omen");
  assert.equal(margit.gameSlug, "elden-ring");

  // Relationships
  assert.ok(margit.stages.length > 0, "Boss must have stages");
  assert.ok(margit.drops.length > 0, "Boss must have drops");
  assert.ok(margit.mechanics.length > 0, "Boss must have mechanics");
  assert.ok(margit.characters.length > 0, "Boss must have counter characters");
  assert.ok(margit.guides.length > 0, "Boss must have guides");

  // Nonexistent boss returns null
  assert.equal(getResolvedBoss("fake-boss-404"), null);
});

test("Entities - Weapon Relationships: Game, Characters, Passives, Guides", () => {
  const moonveil = getResolvedWeapon("moonveil");
  assert.ok(moonveil);
  assert.equal(moonveil.name, "Moonveil");
  assert.equal(moonveil.gameSlug, "elden-ring");
  assert.ok(moonveil.passiveName, "Weapon must have passive name");
  assert.ok(moonveil.characters.length > 0, "Weapon must have characters");

  // Nonexistent weapon returns null
  assert.equal(getResolvedWeapon("fake-sword-999"), null);
});

test("Entities - Guide Relationships: Game, Characters, Bosses, Weapons", () => {
  const guide = getResolvedGuide("elden-ring-limgrave-opening");
  assert.ok(guide);
  assert.equal(guide.gameSlug, "elden-ring");
  assert.ok(guide.relatedCharacters.length > 0, "Guide must have related characters");
  assert.ok(guide.relatedBosses.length > 0, "Guide must have related bosses");
  assert.ok(guide.relatedWeapons.length > 0, "Guide must have related weapons");

  // Nonexistent guide returns null
  assert.equal(getResolvedGuide("fake-guide-slug"), null);
});
