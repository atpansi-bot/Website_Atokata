#!/usr/bin/env node
/**
 * Walkthruism static data pipeline (build-time only)
 *
 * DATA SOURCE (public/walkthruism/data/games|guides + taxonomy JSON)
 *   → INGESTION
 *   → VALIDATION
 *   → NORMALIZATION
 *   → RELATION RESOLUTION
 *   → DERIVED DATA (stats, by-genre, by-platform, capabilities)
 *   → SEARCH INDEX (+ optional letter chunks)
 *   → STATIC ARTIFACTS
 *        public/walkthruism/data/*     (CDN-friendly)
 *        src/data/walkthruism/generated/catalog.json  (bundled into app — no runtime fs)
 *
 * Page views never query a database.
 */
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const dataRoot = join(root, "public/walkthruism/data");
const generatedRoot = join(root, "src/data/walkthruism/generated");

function fail(msg) {
  console.error("[walkthruism:build]", msg);
  process.exit(1);
}

async function readJson(path) {
  try {
    const raw = await readFile(path, "utf8");
    if (!raw.trim()) throw new Error("empty file");
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse ${path}: ${err.message}`);
  }
}

function requireFields(obj, fields, ctx) {
  for (const f of fields) {
    if (obj[f] === undefined || obj[f] === null || obj[f] === "") {
      fail(`${ctx}: missing required field "${f}"`);
    }
  }
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

function deriveCapabilities(g) {
  const genres = new Set((g.genres || []).map((x) => String(x).toLowerCase()));
  const on = (...keys) => keys.some((k) => genres.has(k));
  const existing = g.capabilities || {};
  const base = {
    hasCharacters: on("rpg", "jrpg", "gacha", "mmorpg", "moba", "fighting"),
    hasWeapons: on("rpg", "jrpg", "gacha", "fps", "tps", "shooter", "souls-like", "action"),
    hasElements: on("gacha"),
    hasBanners: on("gacha"),
    hasStages: on("fighting", "rhythm", "racing", "sports"),
    hasMaps: on(
      "open world",
      "mmorpg",
      "moba",
      "fps",
      "tps",
      "extraction",
      "battle royale",
      "metroidvania",
      "sandbox",
    ),
    hasCrafting: on("survival", "sandbox", "simulation", "survival horror"),
    hasCurrency: on("gacha", "mmorpg", "moba"),
    hasDamageCalculator: on("gacha") && on("rpg", "action", "jrpg"),
    hasGuides: Array.isArray(g.guides) && g.guides.length > 0,
    hasBosses: on("souls-like", "rpg", "jrpg", "action", "metroidvania", "horror", "survival horror"),
    hasVehicles: on("racing", "sports"),
    hasDeck: on("card game", "card"),
  };
  for (const [k, v] of Object.entries(existing)) {
    if (v === true) base[k] = true;
  }
  if (Array.isArray(g.guides) && g.guides.length) base.hasGuides = true;
  return base;
}

async function main() {
  const t0 = Date.now();
  await mkdir(join(dataRoot, "games"), { recursive: true });
  await mkdir(join(dataRoot, "guides"), { recursive: true });
  await mkdir(join(dataRoot, "chunks"), { recursive: true });
  await mkdir(generatedRoot, { recursive: true });

  // —— INGESTION ——
  const reservedChunkNames = new Set([
    "0-9.json",
    "a-l.json",
    "a-m.json",
    "m-z.json",
    "a-z.json",
    "manifest.json",
  ]);

  let gameFiles = [];
  try {
    const entries = await readdir(join(dataRoot, "games"), { withFileTypes: true });
    gameFiles = entries
      .filter((e) => e.isFile() && e.name.endsWith(".json") && !reservedChunkNames.has(e.name))
      .map((e) => e.name);
  } catch {
    gameFiles = [];
  }
  let guideFiles = [];
  try {
    const entries = await readdir(join(dataRoot, "guides"), { withFileTypes: true });
    guideFiles = entries
      .filter((e) => e.isFile() && e.name.endsWith(".json") && e.name !== "manifest.json")
      .map((e) => e.name);
  } catch {
    guideFiles = [];
  }

  // CI/deploy: detail JSON may be absent if only catalog is committed.
  // Rebuild public list artifacts from the bundled catalog instead of failing the whole site build.
  if (gameFiles.length === 0) {
    const catalogPath = join(generatedRoot, "catalog.json");
    let catalog;
    try {
      catalog = await readJson(catalogPath);
    } catch {
      fail(
        "no game detail JSON under public/walkthruism/data/games and no src/data/walkthruism/generated/catalog.json — commit one of them",
      );
    }
    if (!catalog.games || !Array.isArray(catalog.games) || catalog.games.length === 0) {
      fail("catalog.json exists but contains no games");
    }
    await mkdir(join(dataRoot, "chunks"), { recursive: true });
    await writeFile(join(dataRoot, "games-list.json"), JSON.stringify(catalog.games));
    await writeFile(join(dataRoot, "guides-list.json"), JSON.stringify(catalog.guides || []));
    await writeFile(join(dataRoot, "search-index.json"), JSON.stringify(catalog.searchIndex || []));
    await writeFile(join(dataRoot, "by-genre.json"), JSON.stringify(catalog.byGenre || {}));
    await writeFile(join(dataRoot, "by-platform.json"), JSON.stringify(catalog.byPlatform || {}));
    await writeFile(join(dataRoot, "stats.json"), JSON.stringify(catalog.stats || {}));
    await writeFile(join(dataRoot, "genres.json"), JSON.stringify(catalog.genres || [], null, 2));
    await writeFile(join(dataRoot, "platforms.json"), JSON.stringify(catalog.platforms || [], null, 2));
    const searchIndex = catalog.searchIndex || [];
    const chunks = {};
    for (const item of searchIndex) {
      const letter = (item.title?.[0] || "#").toUpperCase();
      const key = /[A-Z]/.test(letter) ? letter : "#";
      (chunks[key] ||= []).push(item);
    }
    for (const [letter, items] of Object.entries(chunks)) {
      await writeFile(join(dataRoot, "chunks", `search-${letter}.json`), JSON.stringify(items));
    }
    console.log(
      `[walkthruism:build] OK (from catalog) games=${catalog.games.length} guides=${(catalog.guides || []).length}`,
    );
    return;
  }

  // —— VALIDATION + NORMALIZATION ——
  const games = [];
  const seenIds = new Set();
  const seenSlugs = new Set();
  for (const file of gameFiles) {
    const g = await readJson(join(dataRoot, "games", file));
    requireFields(g, ["id", "slug", "title", "release_year", "developer", "summary"], file);
    if (file !== `${g.slug}.json`) fail(`${file}: filename must match slug ${g.slug}.json`);
    if (seenIds.has(g.id)) fail(`duplicate game id: ${g.id}`);
    if (seenSlugs.has(g.slug)) fail(`duplicate game slug: ${g.slug}`);
    seenIds.add(g.id);
    seenSlugs.add(g.slug);
    if (!Number.isFinite(Number(g.release_year))) fail(`${file}: release_year invalid`);
    g.release_year = Number(g.release_year);
    g.publisher = g.publisher || "";
    g.genres = g.genres || (g.genreRows || []).map((x) => x.name);
    g.platforms = g.platforms || (g.platformRows || []).map((x) => x.name);
    g.genreRows = g.genreRows || [];
    g.platformRows = g.platformRows || [];
    g.tags = g.tags || [];
    g.attributes = g.attributes || [];
    g.guides = g.guides || [];
    g.status = g.status || "released";
    g.contentVisibility = g.contentVisibility || "safe";
    g.metacritic = g.metacritic == null || g.metacritic === "" ? null : Number(g.metacritic);
    g.series_id = g.series_id ?? null;
    games.push(g);
  }
  games.sort((a, b) => a.title.localeCompare(b.title));

  const guides = [];
  const guideSlugs = new Set();
  for (const file of guideFiles) {
    const g = await readJson(join(dataRoot, "guides", file));
    requireFields(g, ["id", "slug", "title", "summary"], file);
    if (!g.game?.slug) fail(`${file}: game.slug required`);
    if (file !== `${g.slug}.json`) fail(`${file}: filename must match slug`);
    if (guideSlugs.has(g.slug)) fail(`duplicate guide slug: ${g.slug}`);
    guideSlugs.add(g.slug);
    g.content_kind = g.content_kind || "guide";
    g.difficulty = g.difficulty || "normal";
    g.sections = Array.isArray(g.sections) ? g.sections : [];
    g.game = {
      slug: g.game.slug,
      title: g.game.title || g.game.slug,
    };
    guides.push(g);
  }
  guides.sort((a, b) => a.title.localeCompare(b.title));

  // Taxonomy
  let genres = [];
  let platforms = [];
  try {
    genres = await readJson(join(dataRoot, "genres.json"));
  } catch {
    const map = new Map();
    for (const g of games) for (const row of g.genreRows || []) map.set(row.id, row);
    genres = [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }
  try {
    platforms = await readJson(join(dataRoot, "platforms.json"));
  } catch {
    const map = new Map();
    for (const g of games) for (const row of g.platformRows || []) map.set(row.id, row);
    platforms = [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  // —— RELATION RESOLUTION ——
  const gamesBySlug = {};
  for (const g of games) {
    const relatedGuides = guides
      .filter((x) => x.game.slug === g.slug)
      .map((x) => ({
        slug: x.slug,
        title: x.title,
        summary: x.summary,
        difficulty: x.difficulty,
        content_kind: x.content_kind,
      }));
    g.guides = relatedGuides;
    g.capabilities = deriveCapabilities(g);
    // Fill genre/platform rows from taxonomy names if missing
    if (!g.genreRows.length && g.genres.length) {
      g.genreRows = g.genres
        .map((name) => genres.find((x) => x.name === name || x.id === slugify(name)))
        .filter(Boolean)
        .map((x) => ({ id: x.id, name: x.name, description: x.description || "" }));
    }
    if (!g.platformRows.length && g.platforms.length) {
      g.platformRows = g.platforms
        .map((name) => platforms.find((x) => x.name === name || x.id === slugify(name)))
        .filter(Boolean)
        .map((x) => ({ id: x.id, name: x.name, family: x.family || "" }));
    }
    gamesBySlug[g.slug] = g;
  }

  for (const g of guides) {
    if (!gamesBySlug[g.game.slug]) {
      console.warn(`[walkthruism:build] guide ${g.slug} references missing game ${g.game.slug}`);
    } else if (!g.game.title) {
      g.game.title = gamesBySlug[g.game.slug].title;
    }
  }

  const guidesBySlug = Object.fromEntries(guides.map((g) => [g.slug, g]));

  // —— DERIVED ——
  const gamesList = games.map((g) => ({
    id: g.id,
    slug: g.slug,
    title: g.title,
    release_year: g.release_year,
    developer: g.developer,
    publisher: g.publisher || "",
    summary: g.summary,
    metacritic: g.metacritic ?? null,
    series_id: g.series_id ?? null,
    genres: g.genres || [],
    platforms: g.platforms || [],
    status: g.status || "released",
    contentVisibility: g.contentVisibility || "safe",
    capabilities: g.capabilities,
  }));

  const guidesList = guides.map((g) => ({
    slug: g.slug,
    title: g.title,
    summary: g.summary,
    difficulty: g.difficulty || "normal",
    content_kind: g.content_kind || "guide",
    gameTitle: g.game.title,
    gameSlug: g.game.slug,
  }));

  // —— SEARCH INDEX ——
  const searchIndex = gamesList.map((g) => ({
    slug: g.slug,
    title: g.title,
    year: g.release_year,
    haystack: [g.title, g.developer, g.publisher, g.summary, ...g.genres, ...g.platforms]
      .join(" ")
      .toLowerCase(),
  }));

  // Chunk search index by first letter for progressive loading if needed
  const chunks = {};
  for (const item of searchIndex) {
    const letter = (item.title[0] || "#").toUpperCase();
    const key = /[A-Z]/.test(letter) ? letter : "#";
    (chunks[key] ||= []).push(item);
  }
  for (const [letter, items] of Object.entries(chunks)) {
    await writeFile(join(dataRoot, "chunks", `search-${letter}.json`), JSON.stringify(items));
  }

  const byGenre = {};
  const byPlatform = {};
  for (const g of gamesList) {
    for (const name of g.genres) (byGenre[name] ||= []).push(g.slug);
    for (const name of g.platforms) (byPlatform[name] ||= []).push(g.slug);
  }

  let sourceUpdatedAt = new Date().toISOString();
  try {
    const s = await readFile(join(root, "src/data/walkthruism/source.json"), "utf8");
    const parsed = JSON.parse(s);
    if (parsed?.meta?.sourceUpdatedAt) sourceUpdatedAt = parsed.meta.sourceUpdatedAt;
  } catch {}

  const now = new Date().toISOString();
  const stats = {
    games: gamesList.length,
    guides: guidesList.length,
    genres: genres.length,
    platforms: platforms.length,
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion: `2026.09.11-static-${gamesList.length}g`,
    identity: "Global Video Game Database, Guide, Archive & Interactive Analysis Platform",
    pipeline: "source→validate→normalize→relations→index→static",
  };

  // —— STATIC ARTIFACTS (CDN) ——
  await writeFile(join(dataRoot, "games-list.json"), JSON.stringify(gamesList));
  await writeFile(join(dataRoot, "guides-list.json"), JSON.stringify(guidesList));
  await writeFile(join(dataRoot, "search-index.json"), JSON.stringify(searchIndex));
  await writeFile(join(dataRoot, "by-genre.json"), JSON.stringify(byGenre));
  await writeFile(join(dataRoot, "by-platform.json"), JSON.stringify(byPlatform));
  await writeFile(join(dataRoot, "stats.json"), JSON.stringify(stats));
  await writeFile(join(dataRoot, "genres.json"), JSON.stringify(genres, null, 2));
  await writeFile(join(dataRoot, "platforms.json"), JSON.stringify(platforms, null, 2));

  // ——— DATA SIZE OPTIMIZATION: GAMES CHUNKING & SPLITTING ———
  const gamesDir = join(dataRoot, "games");
  await mkdir(gamesDir, { recursive: true });

  const chunkAM = [];
  const chunkMZ = [];
  const chunkNum = [];

  for (const g of gamesList) {
    const ch = (g.slug[0] || g.title[0] || "").toLowerCase();
    if (ch >= "a" && ch <= "l") {
      chunkAM.push(g);
    } else if (ch >= "m" && ch <= "z") {
      chunkMZ.push(g);
    } else {
      chunkNum.push(g);
    }
    const detail = gamesBySlug[g.slug] || g;
    await writeFile(join(gamesDir, `${g.slug}.json`), JSON.stringify(detail));
    if (g.id && g.id !== g.slug) {
      await writeFile(join(gamesDir, `${g.id}.json`), JSON.stringify(detail));
    }
  }

  await writeFile(join(gamesDir, "a-m.json"), JSON.stringify(chunkAM));
  await writeFile(join(gamesDir, "m-z.json"), JSON.stringify(chunkMZ));
  await writeFile(join(gamesDir, "0-9.json"), JSON.stringify(chunkNum));
  await writeFile(join(gamesDir, "a-z.json"), JSON.stringify(gamesList));

  const gamesManifest = {
    total: gamesList.length,
    generatedAt: stats.generatedAt,
    sourceUpdatedAt: stats.sourceUpdatedAt,
    datasetVersion: stats.datasetVersion,
    chunks: {
      "a-m": { count: chunkAM.length, file: "/walkthruism/data/games/a-m.json", range: "a-m" },
      "m-z": { count: chunkMZ.length, file: "/walkthruism/data/games/m-z.json", range: "m-z" },
      "0-9": { count: chunkNum.length, file: "/walkthruism/data/games/0-9.json", range: "0-9" },
      "a-z": { count: gamesList.length, file: "/walkthruism/data/games/a-z.json", range: "a-z" },
    },
    updatedAt: stats.generatedAt,
  };
  await writeFile(join(gamesDir, "manifest.json"), JSON.stringify(gamesManifest));

  // ——— DATA SIZE OPTIMIZATION: GUIDES SPLITTING PER GAME (guides/game-id/...) ———
  const guidesDir = join(dataRoot, "guides");
  await mkdir(guidesDir, { recursive: true });

  const guidesByGameMap = {};
  for (const guide of guidesList) {
    const fullGuide = guidesBySlug[guide.slug] || guide;
    const gameSlug = guide.gameSlug || guide.game?.slug || "";
    const gameId = guide.game_id || guide.gameId || gameSlug;

    await writeFile(join(guidesDir, `${guide.slug}.json`), JSON.stringify(fullGuide));

    if (gameId) {
      (guidesByGameMap[gameId] ||= []).push(fullGuide);
    }
    if (gameSlug && gameSlug !== gameId) {
      (guidesByGameMap[gameSlug] ||= []).push(fullGuide);
    }
  }

  for (const [targetGame, gameGuides] of Object.entries(guidesByGameMap)) {
    const targetDir = join(guidesDir, targetGame);
    await mkdir(targetDir, { recursive: true });
    const summaries = gameGuides.map((g) => ({
      id: g.id || g.slug,
      slug: g.slug,
      title: g.title,
      summary: g.summary,
      difficulty: g.difficulty || "normal",
      content_kind: g.content_kind || "guide",
      sectionsCount: Array.isArray(g.sections) ? g.sections.length : 0,
    }));
    await writeFile(join(targetDir, "index.json"), JSON.stringify(summaries));

    for (const g of gameGuides) {
      await writeFile(join(targetDir, `${g.slug}.json`), JSON.stringify(g));
    }
  }

  const guidesManifest = {
    total: guidesList.length,
    gamesCount: Object.keys(guidesByGameMap).length,
    games: Object.keys(guidesByGameMap),
    generatedAt: stats.generatedAt,
    sourceUpdatedAt: stats.sourceUpdatedAt,
    datasetVersion: stats.datasetVersion,
    updatedAt: stats.generatedAt,
  };
  await writeFile(join(guidesDir, "manifest.json"), JSON.stringify(guidesManifest));

  // Bundled catalog for serverless (no runtime disk read)
  const catalog = {
    meta: {
      generatedAt: stats.generatedAt,
      sourceUpdatedAt: stats.sourceUpdatedAt,
      datasetVersion: stats.datasetVersion,
    },
    stats,
    genres,
    platforms,
    games: gamesList,
    gamesBySlug,
    guides: guidesList,
    guidesBySlug,
    byGenre,
    byPlatform,
    searchIndex,
  };
  await writeFile(join(generatedRoot, "catalog.json"), JSON.stringify(catalog));
  await writeFile(
    join(generatedRoot, "catalog.ts"),
    `/* auto-generated by scripts/walkthruism/build-data.mjs — do not edit */\nimport catalog from "./catalog.json";\nexport default catalog;\nexport type WalkthruismCatalog = typeof catalog;\n`,
  );

  // detail JSON under public/.../games is the source of truth (not rewritten here)

  const ms = Date.now() - t0;
  console.log(
    `[walkthruism:build] OK games=${stats.games} guides=${stats.guides} genres=${stats.genres} platforms=${stats.platforms} chunks=${Object.keys(chunks).length} ${ms}ms`,
  );
  console.log(`[walkthruism:build] wrote ${join(generatedRoot, "catalog.json")}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
