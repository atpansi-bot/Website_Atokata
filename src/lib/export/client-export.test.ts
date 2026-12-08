import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatPlainText,
  type GameSummaryPayload,
  type CharacterSummaryPayload,
  type BuildPayload,
  type CalculatorResultPayload,
  type ComparisonResultPayload,
} from "./client-export.ts";
import { DATASET_VERSION } from "../attribution/versioning.ts";

test("Client Export - serializes game summary to plain text with dataset version", () => {
  const payload: GameSummaryPayload = {
    kind: "game",
    title: "Elden Ring",
    year: 2022,
    developer: "FromSoftware",
    publisher: "Bandai Namco",
    platforms: ["PC", "PS5"],
    genres: ["Action RPG"],
    rating: 96,
    summary: "Action RPG open world.",
  };

  const text = formatPlainText(payload);
  assert.ok(text.includes("Elden Ring"));
  assert.ok(text.includes("FromSoftware"));
  assert.ok(text.includes(`Dataset Version: ${DATASET_VERSION}`));
});

test("Client Export - serializes character summary to plain text", () => {
  const payload: CharacterSummaryPayload = {
    kind: "character",
    name: "Tarnished",
    gameTitle: "Elden Ring",
    role: "Protagonist",
    weaponSummary: "Moonveil Katana",
  };

  const text = formatPlainText(payload);
  assert.ok(text.includes("Tarnished"));
  assert.ok(text.includes("Moonveil Katana"));
  assert.ok(text.includes("Protagonist"));
});

test("Client Export - serializes build to plain text", () => {
  const payload: BuildPayload = {
    kind: "build",
    title: "Moonveil Spellblade",
    characterName: "Tarnished",
    gameTitle: "Elden Ring",
    role: "DPS / Hybrid",
    primaryWeapon: "Moonveil +10",
    scalingStats: ["Intelligence", "Dexterity"],
    passivesOrRelics: ["Shard of Alexander"],
    notes: "Utilize Transient Moonlight for poise breaks.",
  };

  const text = formatPlainText(payload);
  assert.ok(text.includes("Moonveil Spellblade"));
  assert.ok(text.includes("Transient Moonlight"));
  assert.ok(text.includes("Intelligence"));
});

test("Client Export - serializes calculator result to plain text", () => {
  const payload: CalculatorResultPayload = {
    kind: "calculator",
    title: "Attack Power Optimizer",
    inputs: [
      { label: "Base Attack", value: 500 },
      { label: "Scaling", value: 1.5 },
    ],
    metrics: [
      { label: "Total AR", value: 750, unit: "dmg", status: "good" },
    ],
    recommendation: "Optimal softcap reached.",
  };

  const text = formatPlainText(payload);
  assert.ok(text.includes("Attack Power Optimizer"));
  assert.ok(text.includes("Total AR: 750 dmg"));
  assert.ok(text.includes("Optimal softcap reached"));
});

test("Client Export - serializes comparison result to plain text", () => {
  const payload: ComparisonResultPayload = {
    kind: "comparison",
    entityType: "game",
    titleA: "Elden Ring",
    titleB: "Hades",
    attributes: [
      { label: "Tahun Rilis", valueA: 2022, valueB: 2020, winner: "none" },
      { label: "Skor", valueA: 96, valueB: 93, winner: "a" },
    ],
  };

  const text = formatPlainText(payload);
  assert.ok(text.includes("Elden Ring vs Hades"));
  assert.ok(text.includes("Tahun Rilis"));
  assert.ok(text.includes("Skor"));
});
