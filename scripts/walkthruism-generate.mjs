#!/usr/bin/env node
/**
 * Walkthruism static pipeline:
 *   source → validate → normalize → relations → derived → search index → JSON chunks
 * Output is CDN-friendly under public/walkthruism/data/ and a bundle for SSR import.
 * Runtime page views do not query a database.
 */
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPublic = join(root, "public", "walkthruism", "data");
const outGen = join(root, "src", "data", "walkthruism", "generated");

function ensureDir(p) {
  mkdirSync(p, { recursive: true });
}

function writeJson(path, data) {
  ensureDir(dirname(path));
  writeFileSync(path, JSON.stringify(data), "utf8");
}

/** @param {unknown} v */
function reqString(v, field) {
  if (typeof v !== "string" || !v.trim()) throw new Error(`Invalid ${field}`);
  return v.trim();
}

/** @param {unknown} v */
function reqInt(v, field) {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || !Number.isInteger(n)) throw new Error(`Invalid ${field}`);
  return n;
}

async function loadSource() {
  const modPath = join(root, "src/data/walkthruism/source.ts");
  // Compile-free: prefer companion JSON if present, else dynamic import via ts strip
  const jsonPath = join(root, "src/data/walkthruism/source.json");
  if (existsSync(jsonPath)) {
    return JSON.parse(readFileSync(jsonPath, "utf8"));
  }
  // Fallback: evaluate source.ts by converting export default
  if (!existsSync(modPath)) throw new Error("Missing source.ts / source.json");
  // Node cannot import TS without strip; require source.json to be generated once from TS by this script's sibling
  throw new Error("source.json required — write catalog source first");
}

function validate(source) {
  const genres = source.genres ?? [];
  const platforms = source.platforms ?? [];
  const games = source.games ?? [];
  const guides = source.guides ?? [];
  const genreIds = new Set(genres.map((g) => g.id));
  const platformIds = new Set(platforms.map((p) => p.id));
  const gameIds = new Set();

  for (const g of genres) {
    reqString(g.id, "genre.id");
    reqString(g.name, "genre.name");
  }
  for (const p of platforms) {
    reqString(p.id, "platform.id");
    reqString(p.name, "platform.name");
  }
  for (const game of games) {
    const id = reqString(game.id, "game.id");
    if (gameIds.has(id)) throw new Error(`Duplicate game id ${id}`);
    gameIds.add(id);
    reqString(game.slug, "game.slug");
    reqString(game.title, "game.title");
    reqInt(game.release_year, "game.release_year");
    reqString(game.developer, "game.developer");
    reqString(game.summary, "game.summary");
    for (const gid of game.genre_ids ?? []) {
      if (!genreIds.has(gid)) throw new Error(`Game ${id} unknown genre ${gid}`);
    }
    for (const pid of game.platform_ids ?? []) {
      if (!platformIds.has(pid)) throw new Error(`Game ${id} unknown platform ${pid}`);
    }
  }
  for (const guide of guides) {
    reqString(guide.slug, "guide.slug");
    if (!gameIds.has(guide.game_id)) throw new Error(`Guide ${guide.slug} unknown game`);
    if (!Array.isArray(guide.sections) || guide.sections.length === 0) {
      throw new Error(`Guide ${guide.slug} needs sections`);
    }
  }
  return { genres, platforms, games, guides, tags: source.tags ?? [], attributeDefs: source.attribute_defs ?? [] };
}

function normalize(validated) {
  const genreMap = Object.fromEntries(validated.genres.map((g) => [g.id, g]));
  const platformMap = Object.fromEntries(validated.platforms.map((p) => [p.id, p]));
  const tagMap = Object.fromEntries((validated.tags ?? []).map((t) => [t.id, t]));

  const games = validated.games.map((g) => {
    const genres = (g.genre_ids ?? []).map((id) => genreMap[id]).filter(Boolean);
    const platforms = (g.platform_ids ?? []).map((id) => platformMap[id]).filter(Boolean);
    const tags = (g.tag_ids ?? []).map((id) => tagMap[id]).filter(Boolean);
    const attributes = (g.attributes ?? []).map((a) => ({
      key: a.key,
      label: a.label,
      value_type: a.value_type,
      value: a.value ?? null,
    }));
    return {
      id: g.id,
      slug: g.slug,
      title: g.title,
      release_year: g.release_year,
      developer: g.developer,
      publisher: g.publisher ?? "",
      summary: g.summary,
      metacritic: g.metacritic ?? null,
      series_id: g.series_id ?? null,
      genres: genres.map((x) => x.name),
      genreRows: genres,
      platforms: platforms.map((x) => x.name),
      platformRows: platforms,
      tags,
      attributes,
    };
  });

  const gamesBySlug = Object.fromEntries(games.map((g) => [g.slug, g]));
  const gamesById = Object.fromEntries(games.map((g) => [g.id, g]));

  const guides = validated.guides.map((guide) => {
    const game = gamesById[guide.game_id];
    return {
      id: guide.id,
      slug: guide.slug,
      title: guide.title,
      summary: guide.summary,
      difficulty: guide.difficulty ?? "normal",
      updated_at: guide.updated_at,
      game: { slug: game.slug, title: game.title },
      sections: guide.sections
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((s) => ({ position: s.position, heading: s.heading, body: s.body })),
    };
  });

  // Attach guide summaries onto game details
  for (const g of games) {
    g.guides = guides
      .filter((x) => x.game.slug === g.slug)
      .map((x) => ({
        slug: x.slug,
        title: x.title,
        summary: x.summary,
        difficulty: x.difficulty,
      }));
  }

  return {
    genres: validated.genres.slice().sort((a, b) => a.name.localeCompare(b.name)),
    platforms: validated.platforms.slice().sort((a, b) => a.name.localeCompare(b.name)),
    games: games.slice().sort((a, b) => a.title.localeCompare(b.title)),
    gamesBySlug,
    guides: guides.slice().sort((a, b) => a.title.localeCompare(b.title)),
    guidesBySlug: Object.fromEntries(guides.map((g) => [g.slug, g])),
  };
}

function derived(norm) {
  const byGenre = {};
  for (const g of norm.genres) byGenre[g.id] = [];
  for (const game of norm.games) {
    for (const gr of game.genreRows) {
      (byGenre[gr.id] ??= []).push(game.slug);
    }
  }
  const byPlatform = {};
  for (const p of norm.platforms) byPlatform[p.id] = [];
  for (const game of norm.games) {
    for (const pl of game.platformRows) {
      (byPlatform[pl.id] ??= []).push(game.slug);
    }
  }
  const now = new Date().toISOString();
  let sourceUpdatedAt = now;
  for (const g of norm.guides) {
    if (g.updated_at && Date.parse(g.updated_at) > Date.parse(sourceUpdatedAt)) {
      sourceUpdatedAt = g.updated_at;
    }
  }

  const stats = {
    games: norm.games.length,
    guides: norm.guides.length,
    genres: norm.genres.length,
    platforms: norm.platforms.length,
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion: `jamstack-${norm.games.length}g`,
  };
  return { byGenre, byPlatform, stats };
}

function searchIndex(norm) {
  return norm.games.map((g) => ({
    slug: g.slug,
    title: g.title,
    developer: g.developer,
    publisher: g.publisher,
    year: g.release_year,
    metacritic: g.metacritic,
    genres: g.genres,
    platforms: g.platforms,
    summary: g.summary,
    // Precomputed haystack for client search
    haystack: [g.title, g.developer, g.publisher, g.summary, ...g.genres, ...g.platforms]
      .join(" ")
      .toLowerCase(),
  }));
}

function listItem(g) {
  return {
    id: g.id,
    slug: g.slug,
    title: g.title,
    release_year: g.release_year,
    developer: g.developer,
    publisher: g.publisher,
    summary: g.summary,
    metacritic: g.metacritic,
    series_id: g.series_id,
    genres: g.genres,
    platforms: g.platforms,
  };
}

async function main() {
  const sourcePath = join(root, "src/data/walkthruism/source.json");
  if (!existsSync(sourcePath)) {
    console.error("Missing src/data/walkthruism/source.json");
    process.exit(1);
  }
  const source = JSON.parse(readFileSync(sourcePath, "utf8"));
  const validated = validate(source);
  const norm = normalize(validated);
  const der = derived(norm);
  const index = searchIndex(norm);

  ensureDir(outPublic);
  ensureDir(join(outPublic, "games"));
  ensureDir(join(outPublic, "guides"));
  ensureDir(outGen);

  writeJson(join(outPublic, "stats.json"), der.stats);
  writeJson(join(outPublic, "genres.json"), norm.genres);
  writeJson(join(outPublic, "platforms.json"), norm.platforms);
  writeJson(join(outPublic, "games-list.json"), norm.games.map(listItem));
  writeJson(join(outPublic, "search-index.json"), index);
  writeJson(join(outPublic, "guides-list.json"), norm.guides.map((g) => ({
    slug: g.slug,
    title: g.title,
    summary: g.summary,
    difficulty: g.difficulty,
    gameTitle: g.game.title,
    gameSlug: g.game.slug,
  })));
  writeJson(join(outPublic, "by-genre.json"), der.byGenre);
  writeJson(join(outPublic, "by-platform.json"), der.byPlatform);

  for (const g of norm.games) {
    writeJson(join(outPublic, "games", `${g.slug}.json`), g);
  }
  for (const g of norm.guides) {
    writeJson(join(outPublic, "guides", `${g.slug}.json`), g);
  }

  // SSR/build bundle — single import, no runtime DB
  const bundle = {
    stats: der.stats,
    genres: norm.genres,
    platforms: norm.platforms,
    games: norm.games.map(listItem),
    gamesBySlug: norm.gamesBySlug,
    guides: norm.guides.map((g) => ({
      slug: g.slug,
      title: g.title,
      summary: g.summary,
      difficulty: g.difficulty,
      gameTitle: g.game.title,
      gameSlug: g.game.slug,
    })),
    guidesBySlug: norm.guidesBySlug,
    byGenre: der.byGenre,
    byPlatform: der.byPlatform,
    searchIndex: index,
  };
  writeJson(join(outGen, "catalog.json"), bundle);
  writeFileSync(
    join(outGen, "catalog.ts"),
    `/* auto-generated by scripts/walkthruism-generate.mjs — do not edit */\n` +
      `import catalog from "./catalog.json";\nexport default catalog;\nexport type WalkthruismCatalog = typeof catalog;\n`,
    "utf8",
  );

  console.log(
    `Walkthruism static data: ${der.stats.games} games, ${der.stats.guides} guides, ${der.stats.genres} genres → public/walkthruism/data + generated catalog`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
