import test from "node:test";
import assert from "node:assert/strict";
import {
  enforceClientDataBoundary,
  assertPublicDataBoundary,
  type GatedAdultGamePlaceholder,
} from "./data-boundary.ts";

test("Client Data Boundary - Safe content passes through with private keys stripped", () => {
  const input = {
    id: "game-1",
    slug: "stellar-blade",
    title: "Stellar Blade",
    release_year: 2024,
    contentVisibility: "safe",
    summary: "Action adventure game.",
    secret: "super-secret-token",
    rawEmail: "admin@example.com",
  };

  const output = enforceClientDataBoundary(input);
  const unlockedOutput = output as unknown as typeof input;
  assert.equal(unlockedOutput.slug, "stellar-blade");
  assert.equal(unlockedOutput.secret, undefined);
  assert.equal(unlockedOutput.rawEmail, undefined);
  assert.equal(unlockedOutput.summary, "Action adventure game.");
});

test("Client Data Boundary - Adult content without gate strips sensitive fields", () => {
  const adultGame = {
    id: "game-adult-1",
    slug: "mature-chronicles",
    title: "Mature Chronicles",
    release_year: 2023,
    contentVisibility: "adult" as const,
    summary: "Explicit adult content and details.",
    contentDescriptors: ["Explicit Nudity", "Strong Violence"],
    description: "Full unredacted sensitive story content.",
  };

  const gated = enforceClientDataBoundary(adultGame, { isAdultGatePassed: false }) as GatedAdultGamePlaceholder & Partial<typeof adultGame>;
  assert.equal(gated.requiresGate, true);
  assert.equal(gated.safeNotice.includes("18+"), true);
  assert.equal(gated.description, undefined);
  assert.equal(gated.contentDescriptors, undefined);
  assert.equal(gated.slug, "mature-chronicles");
});

test("Client Data Boundary - Adult content with gate passed includes fields", () => {
  const adultGame = {
    id: "game-adult-1",
    slug: "mature-chronicles",
    title: "Mature Chronicles",
    release_year: 2023,
    contentVisibility: "adult" as const,
    summary: "Detailed story notes.",
  };

  const unlocked = enforceClientDataBoundary(adultGame, { isAdultGatePassed: true });
  assert.equal((unlocked as typeof adultGame).summary, "Detailed story notes.");
  assert.equal((unlocked as GatedAdultGamePlaceholder).requiresGate, undefined);
});

test("Client Data Boundary - assertPublicDataBoundary detects forbidden keys", () => {
  const cleanData = {
    games: [
      { id: "1", title: "Game One", year: 2022 },
      { id: "2", title: "Game Two", year: 2023 },
    ],
  };
  assert.doesNotThrow(() => assertPublicDataBoundary(cleanData));

  const taintedData = {
    games: [
      { id: "1", title: "Game One" },
      { id: "2", title: "Game Two", webhookSecret: ["whsec_", "12345"].join("") },
    ],
  };
  assert.throws(() => assertPublicDataBoundary(taintedData), /DATA BOUNDARY VIOLATION/);
});
