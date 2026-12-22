import assert from "node:assert/strict";
import test from "node:test";
import {
  decodeDamageCalculatorState,
  encodeDamageCalculatorState,
  type DamageCalculatorUrlState,
} from "../../src/lib/walkthruism/calculator-url-state.ts";

const validState: DamageCalculatorUrlState = {
  version: 1,
  gameSlug: "genshin-impact",
  engineId: "genshin-like",
  characterSlug: "amber",
  abilityId: "fiery-rain",
  weaponName: "Prototype Rancour",
  atk: "1820",
  hp: "16500",
  defStat: "720",
  critRate: "0.65",
  critDmg: "1.42",
  dmgBonus: "0.466",
  skillMul: "2.14",
  enemyDef: "900",
  enemyRes: "0.1",
  enemyState: "stunned, frozen",
  charState: "on-field",
  buffAtkPct: "0.25",
  buffDmgPct: "0.1",
  debuffRes: "0.2",
  forceCrit: false,
};

test("encodes and restores the full calculator setup", () => {
  const query = encodeDamageCalculatorState(validState);
  assert.ok(query?.startsWith("?calc="));
  assert.deepEqual(decodeDamageCalculatorState(query), validState);
  assert.deepEqual(decodeDamageCalculatorState(query.slice(1)), validState);
});

test("preserves empty numeric fields and user-authored text", () => {
  const state = {
    ...validState,
    abilityId: "",
    weaponName: 'Prototype / "Stone"',
    atk: "",
    enemyState: "stunned & broken",
  };
  const query = encodeDamageCalculatorState(state);
  assert.ok(query);
  assert.deepEqual(decodeDamageCalculatorState(query), state);
});

test("ignores absent, malformed, oversized, and unsupported versions", () => {
  assert.equal(decodeDamageCalculatorState(""), null);
  assert.equal(decodeDamageCalculatorState("?other=value"), null);
  assert.equal(decodeDamageCalculatorState("?calc=%7Bbroken"), null);
  assert.equal(decodeDamageCalculatorState("?calc=" + "x".repeat(2_049)), null);
  assert.equal(decodeDamageCalculatorState("?" + "x".repeat(4_097)), null);
  const future = encodeURIComponent(JSON.stringify({ ...validState, version: 2 }));
  assert.equal(decodeDamageCalculatorState("?calc=" + future), null);
});

test("rejects malformed numbers, unknown fields, and oversized text", () => {
  assert.equal(encodeDamageCalculatorState({ ...validState, atk: "12x" }), null);
  assert.equal(encodeDamageCalculatorState({ ...validState, weaponName: "w".repeat(121) }), null);
  assert.equal(
    encodeDamageCalculatorState({ ...validState, extraToken: "secret" } as DamageCalculatorUrlState),
    null,
  );
});

test("keeps long text fields within the URL budget", () => {
  const state = { ...validState, enemyState: "x".repeat(240), charState: "y".repeat(240) };
  const query = encodeDamageCalculatorState(state);
  assert.ok(query);
  assert.deepEqual(decodeDamageCalculatorState(query), state);
});
