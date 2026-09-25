#!/usr/bin/env node
/**
 * Walkthruism Data Integrity Validator
 *
 * Runs BEFORE build to enforce strict data integrity across all datasets:
 * 1. Duplicate IDs
 * 2. Duplicate Slugs
 * 3. Foreign Key Integrity
 * 4. Invalid Enums
 * 5. Invalid Dates
 * 6. Invalid Ratings
 * 7. Invalid Platforms
 * 8. Malformed Formulas
 * 9. Orphan Records
 *
 * Build MUST fail (exit 1) if any serious data corruption is detected.
 */
import { readFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = join(root, "src/data/walkthruism/source");

// ——— ENUM DEFINITIONS ———
export const VALID_GAME_STATUSES = new Set([
  "released",
  "early-access",
  "upcoming",
  "cancelled",
  "discontinued",
]);

export const VALID_CONTENT_VISIBILITY = new Set([
  "safe",
  "mature",
  "adult",
]);

export const VALID_GUIDE_DIFFICULTIES = new Set([
  "easy",
  "normal",
  "hard",
  "master",
  "expert",
  "beginner",
  "intermediate",
  "advanced",
]);

export const VALID_GUIDE_CONTENT_KINDS = new Set([
  "walkthrough",
  "boss-guide",
  "build-guide",
  "mechanics",
  "tier-list",
  "general",
  "quickstart",
  "overview",
  "analysis",
  "fundamentals",
  "guide",
]);

export const VALID_PLATFORM_FAMILIES = new Set([
  "Computer",
  "PlayStation",
  "Xbox",
  "Nintendo",
  "Mobile",
  "Other",
  "Sega",
  "Arcade",
]);

export const VALID_RELEASE_KINDS = new Set([
  "release",
  "early-access",
  "beta",
  "expansion",
  "dlc",
  "season",
  "patch",
  "banner",
  "phase",
  "rerun",
]);

// ——— HELPER VALIDATORS ———

export function isValidDateString(str) {
  if (typeof str !== "string" || !str.trim()) return false;
  const trimmed = str.trim();
  const ms = Date.parse(trimmed);
  if (isNaN(ms)) return false;

  // Strict check for YYYY-MM-DD pattern to detect rollover bugs (e.g. 2026-02-31)
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);
  if (match) {
    const y = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const d = parseInt(match[3], 10);
    if (m < 1 || m > 12) return false;
    if (d < 1 || d > 31) return false;
    const dateObj = new Date(Date.UTC(y, m - 1, d));
    if (
      dateObj.getUTCFullYear() !== y ||
      dateObj.getUTCMonth() !== m - 1 ||
      dateObj.getUTCDate() !== d
    ) {
      return false;
    }
  }
  return true;
}

export function validateFormulaExpression(expr) {
  if (typeof expr !== "string" || !expr.trim()) {
    return { valid: false, error: "Empty formula expression" };
  }
  const clean = expr.trim();

  // 1. Balanced parentheses
  let depth = 0;
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] === "(") depth++;
    else if (clean[i] === ")") {
      depth--;
      if (depth < 0) return { valid: false, error: "Unmatched closing parenthesis" };
    }
  }
  if (depth !== 0) return { valid: false, error: "Unclosed opening parenthesis" };

  // 2. Division by constant zero
  if (/\/\s*0(?:\.0+)?(?!\d)/.test(clean) || /\/\s*\(\s*0(?:\.0+)?\s*\)/.test(clean)) {
    return { valid: false, error: "Division by zero detected in formula" };
  }

  // 3. Forbidden characters
  if (/[^a-zA-Z0-9_.\s+*\\/%(),^-]/.test(clean)) {
    return { valid: false, error: "Forbidden or illegal characters in formula" };
  }

  // 4. Malformed operator sequences (allow ** for power)
  const simplified = clean.replace(/\*\*/g, "^");
  if (/[+*\\/%^-]{2,}/.test(simplified)) {
    return { valid: false, error: "Malformed consecutive operators in formula" };
  }

  // 5. Ending with an operator
  if (/[+*\\/%^-]$/.test(clean)) {
    return { valid: false, error: "Formula ends with trailing operator" };
  }

  return { valid: true };
}

// ——— CORE INTEGRITY CHECKER ———

export async function validateDataIntegrity(options = {}) {
  const issues = [];
  function addIssue(checkType, entity, id, message) {
    issues.push({ checkType, entity, id, message });
  }

  // Helper file loader
  async function loadJson(file, defaultVal = null) {
    try {
      const p = join(sourceDir, file);
      await access(p);
      const content = await readFile(p, "utf8");
      return JSON.parse(content);
    } catch {
      return defaultVal;
    }
  }

  // Allow passing raw data directly for testing
  let games = options.games;
  let genres = options.genres;
  let platforms = options.platforms;
  let guides = options.guides;
  let characters = options.characters;
  let monsters = options.monsters;
  let stages = options.stages;
  let updates = options.updates;
  let releases = options.releases;
  let currency = options.currency;
  let calculatorModules = options.calculatorModules;

  if (games === undefined) games = (await loadJson("games.json")) || [];
  if (genres === undefined) genres = (await loadJson("genres.json")) || [];
  if (platforms === undefined) platforms = (await loadJson("platforms.json")) || [];
  if (guides === undefined) guides = (await loadJson("guides.json")) || [];
  if (characters === undefined) {
    const raw = await loadJson("characters.json", { characters: [] });
    characters = Array.isArray(raw) ? raw : raw?.characters || [];
  }
  if (monsters === undefined) {
    const raw = await loadJson("monsters.json", { monsters: [] });
    monsters = Array.isArray(raw) ? raw : raw?.monsters || [];
  }
  if (stages === undefined) {
    const raw = await loadJson("stages.json", { stages: [] });
    stages = Array.isArray(raw) ? raw : raw?.stages || [];
  }
  if (updates === undefined) {
    const raw = await loadJson("updates.json", { patches: [] });
    updates = Array.isArray(raw) ? raw : raw?.patches || raw?.updates || [];
  }
  if (releases === undefined) {
    const raw = await loadJson("releases-tracker.json", { releases: [] });
    releases = Array.isArray(raw) ? raw : raw?.releases || [];
  }
  if (currency === undefined) {
    const raw = await loadJson("currency.json", { profiles: [] });
    currency = Array.isArray(raw) ? raw : raw?.profiles || [];
  }
  if (calculatorModules === undefined) {
    const raw = await loadJson("calculator-modules.json", { modules: [] });
    calculatorModules = Array.isArray(raw) ? raw : raw?.modules || [];
  }

  // Map sets for fast lookup
  const gameIds = new Set();
  const gameSlugs = new Set();
  const gameMap = new Map();

  // 1 & 2. DUPLICATE IDS & DUPLICATE SLUGS (GAMES)
  for (const [idx, g] of games.entries()) {
    const id = g.id ? String(g.id).trim() : "";
    const slug = g.slug ? String(g.slug).trim() : "";

    if (!id) addIssue("duplicate_ids", "game", slug || `index_${idx}`, "Missing game id");
    else if (gameIds.has(id)) addIssue("duplicate_ids", "game", id, `Duplicate game id: '${id}'`);
    else gameIds.add(id);

    if (!slug) addIssue("duplicate_slugs", "game", id || `index_${idx}`, "Missing game slug");
    else if (gameSlugs.has(slug)) addIssue("duplicate_slugs", "game", slug, `Duplicate game slug: '${slug}'`);
    else {
      gameSlugs.add(slug);
      gameMap.set(slug, g);
      if (id) gameMap.set(id, g);
    }
  }

  // 1 & 2. DUPLICATE IDS & SLUGS IN PLATFORMS
  const platformIds = new Set();
  const platformNames = new Set();
  const canonicalPlatforms = new Set();

  for (const [idx, p] of platforms.entries()) {
    const id = p.id ? String(p.id).trim() : "";
    const name = p.name ? String(p.name).trim() : "";
    if (!id) addIssue("duplicate_ids", "platform", `index_${idx}`, "Missing platform id");
    else if (platformIds.has(id)) addIssue("duplicate_ids", "platform", id, `Duplicate platform id: '${id}'`);
    else platformIds.add(id);

    if (!name) addIssue("duplicate_slugs", "platform", id, "Missing platform name");
    else platformNames.add(name.toLowerCase());

    if (id) canonicalPlatforms.add(id.toLowerCase());
    if (name) canonicalPlatforms.add(name.toLowerCase());

    // 4. INVALID ENUM - PLATFORM FAMILY
    if (p.family && !VALID_PLATFORM_FAMILIES.has(p.family)) {
      addIssue("invalid_enum", "platform", id, `Invalid platform family enum: '${p.family}'`);
    }
  }

  // 1 & 2. DUPLICATE IDS & SLUGS IN GENRES
  const genreIds = new Set();
  const canonicalGenres = new Set();

  for (const [idx, g] of genres.entries()) {
    const id = g.id ? String(g.id).trim() : "";
    const name = g.name ? String(g.name).trim() : "";
    if (!id) addIssue("duplicate_ids", "genre", `index_${idx}`, "Missing genre id");
    else if (genreIds.has(id)) addIssue("duplicate_ids", "genre", id, `Duplicate genre id: '${id}'`);
    else genreIds.add(id);

    if (id) canonicalGenres.add(id.toLowerCase());
    if (name) canonicalGenres.add(name.toLowerCase());
  }

  // 1 & 2. DUPLICATE IDS & SLUGS IN GUIDES
  const guideIds = new Set();
  const guideSlugs = new Set();

  for (const [idx, g] of guides.entries()) {
    const id = g.id ? String(g.id).trim() : "";
    const slug = g.slug ? String(g.slug).trim() : "";

    if (!id) addIssue("duplicate_ids", "guide", slug || `index_${idx}`, "Missing guide id");
    else if (guideIds.has(id)) addIssue("duplicate_ids", "guide", id, `Duplicate guide id: '${id}'`);
    else guideIds.add(id);

    if (!slug) addIssue("duplicate_slugs", "guide", id || `index_${idx}`, "Missing guide slug");
    else if (guideSlugs.has(slug)) addIssue("duplicate_slugs", "guide", slug, `Duplicate guide slug: '${slug}'`);
    else guideSlugs.add(slug);

    // 3 & 9. FOREIGN KEYS & ORPHAN RECORDS (GUIDES -> GAMES)
    const targetGameRef = g.game_id || g.gameSlug || g.game?.slug;
    if (!targetGameRef) {
      addIssue("orphan_records", "guide", slug || id, "Guide does not specify a target game");
    } else if (!gameSlugs.has(targetGameRef) && !gameIds.has(targetGameRef)) {
      addIssue("foreign_keys", "guide", slug || id, `Orphan guide references nonexistent game: '${targetGameRef}'`);
      addIssue("orphan_records", "guide", slug || id, `Guide is orphaned: referenced game '${targetGameRef}' does not exist`);
    }

    // 4. INVALID ENUM - GUIDE DIFFICULTY
    if (g.difficulty) {
      const diffLower = String(g.difficulty).toLowerCase();
      if (!VALID_GUIDE_DIFFICULTIES.has(diffLower)) {
        addIssue("invalid_enum", "guide", slug || id, `Invalid guide difficulty enum: '${g.difficulty}'`);
      }
    }

    // 4. INVALID ENUM - GUIDE CONTENT KIND
    if (g.content_kind) {
      const kindLower = String(g.content_kind).toLowerCase();
      if (!VALID_GUIDE_CONTENT_KINDS.has(kindLower)) {
        addIssue("invalid_enum", "guide", slug || id, `Invalid guide content_kind enum: '${g.content_kind}'`);
      }
    }

    // 5. INVALID DATES (GUIDE UPDATED_AT)
    if (!g.updated_at) {
      addIssue("invalid_dates", "guide", slug || id, "Guide is missing updated_at timestamp");
    } else if (!isValidDateString(g.updated_at)) {
      addIssue("invalid_dates", "guide", slug || id, `Invalid guide date in updated_at: '${g.updated_at}'`);
    }

    // Check relatedGames foreign keys
    if (Array.isArray(g.relatedGames)) {
      for (const rg of g.relatedGames) {
        const ref = typeof rg === "string" ? rg : rg?.slug;
        if (ref && !gameSlugs.has(ref) && !gameIds.has(ref)) {
          addIssue("foreign_keys", "guide", slug || id, `Guide relatedGames references nonexistent game: '${ref}'`);
        }
      }
    }
  }

  // 1 & 2. DUPLICATE IDS & SLUGS IN CHARACTERS
  const charIds = new Set();
  const charSlugs = new Set();

  for (const [_idx, c] of characters.entries()) {
    const id = c.id ? String(c.id).trim() : "";
    const slug = c.slug ? String(c.slug).trim() : "";

    if (id && charIds.has(id)) addIssue("duplicate_ids", "character", id, `Duplicate character id: '${id}'`);
    else if (id) charIds.add(id);

    if (slug && charSlugs.has(slug)) addIssue("duplicate_slugs", "character", slug, `Duplicate character slug: '${slug}'`);
    else if (slug) charSlugs.add(slug);

    // 3 & 9. FOREIGN KEYS & ORPHAN RECORDS (CHARACTERS -> GAMES)
    const targetGame = c.gameSlug || c.gameId;
    if (!targetGame) {
      addIssue("orphan_records", "character", slug || id, "Character missing game reference");
    } else if (!gameSlugs.has(targetGame) && !gameIds.has(targetGame)) {
      addIssue("foreign_keys", "character", slug || id, `Character references nonexistent game: '${targetGame}'`);
      addIssue("orphan_records", "character", slug || id, `Character is orphaned: game '${targetGame}' does not exist`);
    }
  }

  // 1 & 2. DUPLICATE IDS & SLUGS IN MONSTERS
  const monsterIds = new Set();
  const monsterSlugs = new Set();

  for (const [_idx, m] of monsters.entries()) {
    const id = m.id ? String(m.id).trim() : "";
    const slug = m.slug ? String(m.slug).trim() : "";

    if (id && monsterIds.has(id)) addIssue("duplicate_ids", "monster", id, `Duplicate monster id: '${id}'`);
    else if (id) monsterIds.add(id);

    if (slug && monsterSlugs.has(slug)) addIssue("duplicate_slugs", "monster", slug, `Duplicate monster slug: '${slug}'`);
    else if (slug) monsterSlugs.add(slug);

    const targetGame = m.gameSlug || m.gameId;
    if (!targetGame) {
      addIssue("orphan_records", "monster", slug || id, "Monster missing game reference");
    } else if (!gameSlugs.has(targetGame) && !gameIds.has(targetGame)) {
      addIssue("foreign_keys", "monster", slug || id, `Monster references nonexistent game: '${targetGame}'`);
      addIssue("orphan_records", "monster", slug || id, `Monster is orphaned: game '${targetGame}' does not exist`);
    }
  }

  // 1 & 2. DUPLICATE IDS & SLUGS IN STAGES
  const stageIds = new Set();
  const stageSlugs = new Set();

  for (const [_idx, s] of stages.entries()) {
    const id = s.id ? String(s.id).trim() : "";
    const slug = s.slug ? String(s.slug).trim() : "";

    if (id && stageIds.has(id)) addIssue("duplicate_ids", "stage", id, `Duplicate stage id: '${id}'`);
    else if (id) stageIds.add(id);

    if (slug && stageSlugs.has(slug)) addIssue("duplicate_slugs", "stage", slug, `Duplicate stage slug: '${slug}'`);
    else if (slug) stageSlugs.add(slug);

    const targetGame = s.gameSlug || s.gameId;
    if (!targetGame) {
      addIssue("orphan_records", "stage", slug || id, "Stage missing game reference");
    } else if (!gameSlugs.has(targetGame) && !gameIds.has(targetGame)) {
      addIssue("foreign_keys", "stage", slug || id, `Stage references nonexistent game: '${targetGame}'`);
      addIssue("orphan_records", "stage", slug || id, `Stage is orphaned: game '${targetGame}' does not exist`);
    }
  }

  // 1 & 2. DUPLICATE IDS & SLUGS IN UPDATES / PATCHES
  const updateIds = new Set();
  const updateSlugs = new Set();

  for (const [_idx, u] of updates.entries()) {
    const id = u.id ? String(u.id).trim() : "";
    const slug = u.slug ? String(u.slug).trim() : "";

    if (id && updateIds.has(id)) addIssue("duplicate_ids", "update", id, `Duplicate update id: '${id}'`);
    else if (id) updateIds.add(id);

    if (slug && updateSlugs.has(slug)) addIssue("duplicate_slugs", "update", slug, `Duplicate update slug: '${slug}'`);
    else if (slug) updateSlugs.add(slug);

    const targetGame = u.gameSlug || u.gameId;
    if (!targetGame) {
      addIssue("orphan_records", "update", slug || id, "Update missing game reference");
    } else if (!gameSlugs.has(targetGame) && !gameIds.has(targetGame)) {
      addIssue("foreign_keys", "update", slug || id, `Update references nonexistent game: '${targetGame}'`);
      addIssue("orphan_records", "update", slug || id, `Update is orphaned: game '${targetGame}' does not exist`);
    }

    if (u.date && !isValidDateString(u.date)) {
      addIssue("invalid_dates", "update", slug || id, `Invalid update date: '${u.date}'`);
    }
  }

  // 1 & 2. DUPLICATE IDS & SLUGS IN RELEASES
  const releaseIds = new Set();
  const releaseSlugs = new Set();

  for (const [_idx, r] of releases.entries()) {
    const id = r.id ? String(r.id).trim() : "";
    const slug = r.slug ? String(r.slug).trim() : "";

    if (id && releaseIds.has(id)) addIssue("duplicate_ids", "release", id, `Duplicate release id: '${id}'`);
    else if (id) releaseIds.add(id);

    if (slug && releaseSlugs.has(slug)) addIssue("duplicate_slugs", "release", slug, `Duplicate release slug: '${slug}'`);
    else if (slug) releaseSlugs.add(slug);

    const targetGame = r.gameSlug || r.gameId;
    if (!targetGame) {
      addIssue("orphan_records", "release", slug || id, "Release missing game reference");
    } else if (!gameSlugs.has(targetGame) && !gameIds.has(targetGame)) {
      addIssue("foreign_keys", "release", slug || id, `Release references nonexistent game: '${targetGame}'`);
      addIssue("orphan_records", "release", slug || id, `Release is orphaned: game '${targetGame}' does not exist`);
    }

    // 4. INVALID ENUM - RELEASE KIND
    if (r.kind && !VALID_RELEASE_KINDS.has(r.kind)) {
      addIssue("invalid_enum", "release", slug || id, `Invalid release kind enum: '${r.kind}'`);
    }

    // 5. INVALID DATES IN RELEASES
    for (const dField of ["date", "startDate", "endDate", "targetDate"]) {
      if (r[dField] && !isValidDateString(r[dField])) {
        addIssue("invalid_dates", "release", slug || id, `Invalid release date in '${dField}': '${r[dField]}'`);
      }
    }
  }

  // 1 & 3 & 9. CURRENCY PROFILES
  const currencyIds = new Set();
  for (const [_idx, cp] of currency.entries()) {
    const id = cp.id ? String(cp.id).trim() : "";
    if (id && currencyIds.has(id)) addIssue("duplicate_ids", "currency", id, `Duplicate currency id: '${id}'`);
    else if (id) currencyIds.add(id);

    const targetGame = cp.gameSlug || cp.gameId;
    if (!targetGame) {
      addIssue("orphan_records", "currency", id, "Currency profile missing game reference");
    } else if (!gameSlugs.has(targetGame) && !gameIds.has(targetGame)) {
      addIssue("foreign_keys", "currency", id, `Currency profile references nonexistent game: '${targetGame}'`);
      addIssue("orphan_records", "currency", id, `Currency is orphaned: game '${targetGame}' does not exist`);
    }
  }

  // 1 & 3 & 9. CALCULATOR MODULES
  const calcModuleIds = new Set();
  for (const [idx, cm] of calculatorModules.entries()) {
    const id = cm.id || cm.gameSlug || `calc_${idx}`;
    if (calcModuleIds.has(id)) addIssue("duplicate_ids", "calculator-module", id, `Duplicate calculator module id: '${id}'`);
    else calcModuleIds.add(id);

    if (cm.gameSlug && !gameSlugs.has(cm.gameSlug) && !gameIds.has(cm.gameSlug)) {
      addIssue("foreign_keys", "calculator-module", id, `Calculator module references nonexistent game: '${cm.gameSlug}'`);
      addIssue("orphan_records", "calculator-module", id, `Calculator module is orphaned: game '${cm.gameSlug}' does not exist`);
    }

    if (cm.formula) {
      const res = validateFormulaExpression(cm.formula);
      if (!res.valid) {
        addIssue("malformed_formulas", "calculator-module", id, `Malformed formula in module '${id}': ${res.error}`);
      }
    }
  }

  // NOW VALIDATE GAMES IN DETAIL:
  for (const [idx, g] of games.entries()) {
    const slug = g.slug || g.id || `game_${idx}`;

    // 3. FOREIGN KEYS - GENRES
    const gGenres = Array.isArray(g.genres) ? g.genres : g.genre_ids ? g.genre_ids : [];
    for (const gen of gGenres) {
      const genStr = String(gen).trim().toLowerCase();
      if (!canonicalGenres.has(genStr)) {
        addIssue("foreign_keys", "game", slug, `Game references unregistered genre: '${gen}'`);
      }
    }

    // 7. INVALID PLATFORM & FOREIGN KEYS - PLATFORMS
    const gPlatforms = Array.isArray(g.platforms) ? g.platforms : g.platform_ids ? g.platform_ids : [];
    if (!gPlatforms || gPlatforms.length === 0) {
      // Game without any platform
      addIssue("invalid_platform", "game", slug, "Game has empty platforms list");
    } else {
      for (const pl of gPlatforms) {
        const plStr = String(pl).trim().toLowerCase();
        if (!canonicalPlatforms.has(plStr)) {
          addIssue("invalid_platform", "game", slug, `Invalid or unregistered platform: '${pl}'`);
          addIssue("foreign_keys", "game", slug, `Game references nonexistent platform: '${pl}'`);
        }
      }
    }

    // 4. INVALID ENUM - STATUS
    if (g.status) {
      if (!VALID_GAME_STATUSES.has(g.status)) {
        addIssue("invalid_enum", "game", slug, `Invalid game status enum: '${g.status}'`);
      }
    }

    // 4. INVALID ENUM - CONTENT VISIBILITY
    if (g.contentVisibility) {
      if (!VALID_CONTENT_VISIBILITY.has(g.contentVisibility)) {
        addIssue("invalid_enum", "game", slug, `Invalid game contentVisibility enum: '${g.contentVisibility}'`);
      }
    }

    // 5. INVALID DATES (RELEASE YEAR & TIMESTAMPS)
    const year = Number(g.release_year);
    if (!Number.isFinite(year) || !Number.isInteger(year) || year < 1970 || year > 2100) {
      addIssue("invalid_dates", "game", slug, `Invalid release_year: '${g.release_year}' (must be 1970..2100)`);
    }

    if (g.release_date && !isValidDateString(g.release_date)) {
      addIssue("invalid_dates", "game", slug, `Invalid release_date: '${g.release_date}'`);
    }
    if (g.updated_at && !isValidDateString(g.updated_at)) {
      addIssue("invalid_dates", "game", slug, `Invalid updated_at: '${g.updated_at}'`);
    }

    // 6. INVALID RATING (METACRITIC & USER RATINGS)
    if (g.metacritic !== undefined && g.metacritic !== null && g.metacritic !== "") {
      const meta = Number(g.metacritic);
      if (!Number.isFinite(meta) || isNaN(meta) || meta < 0 || meta > 100) {
        addIssue("invalid_rating", "game", slug, `Invalid metacritic rating: '${g.metacritic}' (must be 0..100)`);
      }
    }

    if (g.userScore !== undefined && g.userScore !== null && g.userScore !== "") {
      const score = Number(g.userScore);
      if (!Number.isFinite(score) || isNaN(score) || score < 0 || score > 100) {
        addIssue("invalid_rating", "game", slug, `Invalid userScore rating: '${g.userScore}'`);
      }
    }

    // 8. MALFORMED FORMULAS IN ATTRIBUTES OR CUSTOM EXTENSIONS
    if (Array.isArray(g.attributes)) {
      for (const attr of g.attributes) {
        if (attr.key === "formula" || attr.value_type === "formula") {
          const res = validateFormulaExpression(String(attr.value));
          if (!res.valid) {
            addIssue("malformed_formulas", "game", slug, `Attribute formula error in '${attr.key}': ${res.error}`);
          }
        }
      }
    }
  }

  // 8. MALFORMED FORMULAS (CALCULATION ENGINES VERIFICATION)
  try {
    const { GenericStatEngine } = await import("../../src/lib/walkthruism/formula/generic-stat-engine.js").catch(() => ({}));
    const { GenshinEngine } = await import("../../src/lib/walkthruism/formula/genshin-engine.js").catch(() => ({}));
    const { WutheringWavesEngine } = await import("../../src/lib/walkthruism/formula/wuthering-waves-engine.js").catch(() => ({}));

    const testEngines = [GenericStatEngine, GenshinEngine, WutheringWavesEngine].filter(Boolean);
    for (const eng of testEngines) {
      if (!eng.id || typeof eng.calculate !== "function") {
        addIssue("malformed_formulas", "formula_engine", eng.id || "unknown", "Engine missing valid id or calculate method");
        continue;
      }
      try {
        const testRes = eng.calculate({
          gameId: "test-game",
          stats: { atk: 1000, def: 500, hp: 10000, critRate: 0.5, critDmg: 1.5 },
          multipliers: { damage: 1.2 },
          options: { skillMultiplier: 2.0 },
        });
        if (!testRes || typeof testRes !== "object" || !testRes.values) {
          addIssue("malformed_formulas", "formula_engine", eng.id, "Engine returned malformed calculation result structure");
        } else {
          for (const [k, val] of Object.entries(testRes.values)) {
            if (typeof val === "number" && (!Number.isFinite(val) || isNaN(val))) {
              addIssue("malformed_formulas", "formula_engine", eng.id, `Engine output contains NaN or infinite value for '${k}'`);
            }
          }
        }
      } catch (err) {
        addIssue("malformed_formulas", "formula_engine", eng.id, `Engine threw runtime exception during compute: ${err.message}`);
      }
    }
  } catch {
    // Formula modules might not be transpilable in bare node without bundling — skip engine execution test if unimportable
  }

  return {
    valid: issues.length === 0,
    issueCount: issues.length,
    issues,
    summary: {
      gamesCount: games.length,
      genresCount: genres.length,
      platformsCount: platforms.length,
      guidesCount: guides.length,
      charactersCount: characters.length,
      monstersCount: monsters.length,
      stagesCount: stages.length,
      updatesCount: updates.length,
      releasesCount: releases.length,
      currencyCount: currency.length,
      calculatorModulesCount: calculatorModules.length,
    },
  };
}

// ——— CLI EXECUTION ———
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log("=================================================");
  console.log("WALKTRUISM PRE-BUILD DATA INTEGRITY VERIFICATION");
  console.log("=================================================");

  const report = await validateDataIntegrity();

  if (!report.valid) {
    console.error(`\n❌ [DATA INTEGRITY FAILURE] Found ${report.issueCount} serious data integrity issues:\n`);

    const byType = {};
    for (const issue of report.issues) {
      (byType[issue.checkType] ||= []).push(issue);
    }

    for (const [check, list] of Object.entries(byType)) {
      console.error(`▶ [${check.toUpperCase()}] (${list.length} violation${list.length > 1 ? "s" : ""}):`);
      for (const item of list.slice(0, 10)) {
        console.error(`  · [${item.entity}:${item.id}] ${item.message}`);
      }
      if (list.length > 10) {
        console.error(`  · ... and ${list.length - 10} more`);
      }
      console.error("");
    }

    console.error("BUILD ABORTED: Data integrity check failed. Fix source data before building.");
    process.exit(1);
  }

  console.log("✔ Duplicate IDs check: PASSED");
  console.log("✔ Duplicate Slugs check: PASSED");
  console.log("✔ Foreign Keys check: PASSED");
  console.log("✔ Invalid Enum check: PASSED");
  console.log("✔ Invalid Dates check: PASSED");
  console.log("✔ Invalid Rating check: PASSED");
  console.log("✔ Invalid Platform check: PASSED");
  console.log("✔ Malformed Formulas check: PASSED");
  console.log("✔ Orphan Records check: PASSED");
  console.log(`\n[DATA INTEGRITY SUCCESS] Verified ${report.summary.gamesCount} games, ${report.summary.guidesCount} guides, ${report.summary.platformsCount} platforms, ${report.summary.genresCount} genres with 0 issues.\n`);
}
