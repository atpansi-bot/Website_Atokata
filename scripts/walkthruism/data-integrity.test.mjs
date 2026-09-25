import test from "node:test";
import assert from "node:assert/strict";
import {
  validateDataIntegrity,
  validateFormulaExpression,
  isValidDateString,
} from "./validate-data-integrity.mjs";

test("Data Integrity - Production datasets pass all integrity checks", async () => {
  const report = await validateDataIntegrity();
  assert.equal(report.valid, true, `Production data should pass integrity checks without errors. Found: ${JSON.stringify(report.issues)}`);
  assert.equal(report.issueCount, 0);
  assert.ok(report.summary.gamesCount > 0, "Games count should be positive");
  assert.ok(report.summary.genresCount > 0, "Genres count should be positive");
  assert.ok(report.summary.platformsCount > 0, "Platforms count should be positive");
});

test("Data Integrity - Detects duplicate IDs", async () => {
  const baseGames = [
    { id: "game-1", slug: "game-one", title: "Game One", release_year: 2022, platforms: ["PC"], genres: ["Action"] },
    { id: "game-1", slug: "game-two", title: "Game Two", release_year: 2023, platforms: ["PC"], genres: ["Action"] },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "Computer" }];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms });
  assert.equal(report.valid, false);
  const dupId = report.issues.find((i) => i.checkType === "duplicate_ids" && i.id === "game-1");
  assert.ok(dupId, "Should detect duplicate game ID 'game-1'");
});

test("Data Integrity - Detects duplicate slugs", async () => {
  const baseGames = [
    { id: "game-1", slug: "same-slug", title: "Game One", release_year: 2022, platforms: ["PC"], genres: ["Action"] },
    { id: "game-2", slug: "same-slug", title: "Game Two", release_year: 2023, platforms: ["PC"], genres: ["Action"] },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "Computer" }];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms });
  assert.equal(report.valid, false);
  const dupSlug = report.issues.find((i) => i.checkType === "duplicate_slugs" && i.id === "same-slug");
  assert.ok(dupSlug, "Should detect duplicate game slug 'same-slug'");
});

test("Data Integrity - Detects foreign key violations (orphan game genres & platforms)", async () => {
  const baseGames = [
    { id: "game-1", slug: "game-1", title: "Game One", release_year: 2022, platforms: ["UnregisteredPlatform"], genres: ["UnregisteredGenre"] },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "Computer" }];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms });
  assert.equal(report.valid, false);
  const genIssue = report.issues.find((i) => i.checkType === "foreign_keys" && i.message.includes("UnregisteredGenre"));
  const plIssue = report.issues.find((i) => i.checkType === "foreign_keys" && i.message.includes("UnregisteredPlatform"));
  assert.ok(genIssue, "Should report foreign key error for unregistered genre");
  assert.ok(plIssue, "Should report foreign key error for unregistered platform");
});

test("Data Integrity - Detects orphan records (guides, characters, updates referencing nonexistent game)", async () => {
  const baseGames = [
    { id: "game-1", slug: "game-1", title: "Game One", release_year: 2022, platforms: ["PC"], genres: ["Action"] },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "Computer" }];
  const guides = [
    { id: "guide-1", slug: "guide-1", game_id: "nonexistent-game", title: "Guide", updated_at: "2026-09-01", difficulty: "normal" },
  ];
  const characters = [
    { id: "c-1", slug: "char-1", gameSlug: "nonexistent-game", name: "Hero" },
  ];
  const updates = [
    { id: "u-1", slug: "upd-1", gameSlug: "nonexistent-game", version: "1.0", date: "2026-09-01" },
  ];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms, guides, characters, updates });
  assert.equal(report.valid, false);
  const orphanGuide = report.issues.find((i) => i.checkType === "orphan_records" && i.entity === "guide");
  const orphanChar = report.issues.find((i) => i.checkType === "orphan_records" && i.entity === "character");
  const orphanUpd = report.issues.find((i) => i.checkType === "orphan_records" && i.entity === "update");

  assert.ok(orphanGuide, "Should detect orphan guide");
  assert.ok(orphanChar, "Should detect orphan character");
  assert.ok(orphanUpd, "Should detect orphan update");
});

test("Data Integrity - Detects invalid enum values", async () => {
  const baseGames = [
    { id: "game-1", slug: "game-1", title: "Game One", release_year: 2022, platforms: ["PC"], genres: ["Action"], status: "invalid-status-enum", contentVisibility: "invalid-vis" },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "InvalidFamilyEnum" }];
  const guides = [
    { id: "g-1", slug: "g-1", game_id: "game-1", title: "Guide", updated_at: "2026-09-01", difficulty: "super-extreme-unreal" },
  ];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms, guides });
  assert.equal(report.valid, false);
  const stIssue = report.issues.find((i) => i.checkType === "invalid_enum" && i.entity === "game" && i.message.includes("invalid-status-enum"));
  const plIssue = report.issues.find((i) => i.checkType === "invalid_enum" && i.entity === "platform");
  const gdIssue = report.issues.find((i) => i.checkType === "invalid_enum" && i.entity === "guide");

  assert.ok(stIssue, "Should report invalid game status enum");
  assert.ok(plIssue, "Should report invalid platform family enum");
  assert.ok(gdIssue, "Should report invalid guide difficulty enum");
});

test("Data Integrity - Detects invalid dates and calendar rollovers", async () => {
  assert.equal(isValidDateString("2026-09-24"), true);
  assert.equal(isValidDateString("2026-09-24T18:00:00Z"), true);
  assert.equal(isValidDateString("invalid-date-string"), false);
  assert.equal(isValidDateString("2026-02-31"), false, "Feb 31 does not exist in calendar");
  assert.equal(isValidDateString("2026-13-01"), false, "Month 13 does not exist");

  const baseGames = [
    { id: "game-1", slug: "game-1", title: "Game One", release_year: 1850, release_date: "not-a-valid-date", platforms: ["PC"], genres: ["Action"] },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "Computer" }];
  const guides = [
    { id: "g-1", slug: "g-1", game_id: "game-1", title: "Guide", updated_at: "2026-02-31", difficulty: "normal" },
  ];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms, guides });
  assert.equal(report.valid, false);
  const yrIssue = report.issues.find((i) => i.checkType === "invalid_dates" && i.message.includes("release_year"));
  const dtIssue = report.issues.find((i) => i.checkType === "invalid_dates" && i.message.includes("release_date"));
  const gdDtIssue = report.issues.find((i) => i.checkType === "invalid_dates" && i.entity === "guide");

  assert.ok(yrIssue, "Should report invalid release_year 1850");
  assert.ok(dtIssue, "Should report invalid release_date");
  assert.ok(gdDtIssue, "Should report invalid guide updated_at with calendar rollover");
});

test("Data Integrity - Detects invalid ratings", async () => {
  const baseGames = [
    { id: "game-1", slug: "game-1", title: "Game 1", release_year: 2022, metacritic: 150, platforms: ["PC"], genres: ["Action"] },
    { id: "game-2", slug: "game-2", title: "Game 2", release_year: 2023, metacritic: -10, platforms: ["PC"], genres: ["Action"] },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "Computer" }];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms });
  assert.equal(report.valid, false);
  const highMeta = report.issues.find((i) => i.checkType === "invalid_rating" && i.id === "game-1");
  const negMeta = report.issues.find((i) => i.checkType === "invalid_rating" && i.id === "game-2");

  assert.ok(highMeta, "Should report metacritic > 100");
  assert.ok(negMeta, "Should report metacritic < 0");
});

test("Data Integrity - Detects invalid and missing platforms", async () => {
  const baseGames = [
    { id: "game-1", slug: "game-1", title: "Game 1", release_year: 2022, platforms: ["FakeStation 9"], genres: ["Action"] },
    { id: "game-2", slug: "game-2", title: "Game 2", release_year: 2023, platforms: [], genres: ["Action"] },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "Computer" }];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms });
  assert.equal(report.valid, false);
  const fakePl = report.issues.find((i) => i.checkType === "invalid_platform" && i.id === "game-1");
  const emptyPl = report.issues.find((i) => i.checkType === "invalid_platform" && i.id === "game-2");

  assert.ok(fakePl, "Should report unregistered platform 'FakeStation 9'");
  assert.ok(emptyPl, "Should report empty platforms list");
});

test("Data Integrity - Detects malformed formulas", async () => {
  // Balanced parentheses
  assert.equal(validateFormulaExpression("(atk * 1.5) + def").valid, true);
  assert.equal(validateFormulaExpression("((atk * 1.5)").valid, false);
  assert.equal(validateFormulaExpression("atk * 1.5))").valid, false);

  // Division by zero
  assert.equal(validateFormulaExpression("atk / 0").valid, false);
  assert.equal(validateFormulaExpression("atk / (0)").valid, false);

  // Forbidden characters
  assert.equal(validateFormulaExpression("atk $ 500").valid, false);

  // Malformed operators
  assert.equal(validateFormulaExpression("atk ++ def").valid, false);
  assert.equal(validateFormulaExpression("atk * ").valid, false);

  // Attribute formula check in game
  const baseGames = [
    {
      id: "game-1",
      slug: "game-1",
      title: "Game 1",
      release_year: 2022,
      platforms: ["PC"],
      genres: ["Action"],
      attributes: [{ key: "formula", label: "DMG Formula", value_type: "formula", value: "atk / 0" }],
    },
  ];
  const genres = [{ id: "action", name: "Action", description: "Action games" }];
  const platforms = [{ id: "pc", name: "PC", family: "Computer" }];

  const report = await validateDataIntegrity({ games: baseGames, genres, platforms });
  assert.equal(report.valid, false);
  const formIssue = report.issues.find((i) => i.checkType === "malformed_formulas");
  assert.ok(formIssue, "Should report malformed formula in game attributes");
});
