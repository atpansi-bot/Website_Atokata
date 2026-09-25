#!/usr/bin/env node
/**
 * Build Global Game Database entities from legacy catalog / source JSON.
 * Output: src/data/walkthruism/db/*.json + database.json
 * Frontend must load these datasets — not hardcode game lists.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = join(root, "src/data/walkthruism/db");
const publicDb = join(root, "public/walkthruism/data/db");

function slugify(name) {
  return String(name)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "unknown";
}

function entityMap() {
  const bySlug = new Map();
  return {
    upsert(name, extra = {}) {
      const n = String(name || "").trim();
      if (!n) return null;
      const slug = slugify(n);
      if (!bySlug.has(slug)) {
        bySlug.set(slug, { id: slug, slug, name: n, ...extra });
      }
      return slug;
    },
    all() {
      return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
    },
  };
}

const catalog = JSON.parse(
  await readFile(join(root, "src/data/walkthruism/generated/catalog.json"), "utf8"),
);
const legacyGames = catalog.games || [];
const legacyGenres = catalog.genres || [];
const legacyPlatforms = catalog.platforms || [];

const developers = entityMap();
const publishers = entityMap();
const studios = entityMap();
const platforms = entityMap();
const engines = entityMap();
const genres = entityMap();
const tags = entityMap();
const modes = entityMap();
const regions = entityMap();
const languages = entityMap();

// Seed known taxonomies from catalog
for (const g of legacyGenres) {
  genres.upsert(g.name || g.id, { description: g.description || "" });
}
for (const p of legacyPlatforms) {
  platforms.upsert(p.name || p.id, { family: p.family || "", manufacturer: p.manufacturer || "" });
}

// Seed standard modes (optional flags on games reference these)
for (const m of ["Singleplayer", "Multiplayer", "Co-op", "Competitive", "Online", "Offline"]) {
  modes.upsert(m);
}

// Seed common regions / languages without forcing on every game
for (const r of ["Worldwide", "North America", "Europe", "Japan", "Southeast Asia"]) {
  regions.upsert(r);
}
for (const l of [
  ["English", "en"],
  ["Japanese", "ja"],
  ["Indonesian", "id"],
  ["Simplified Chinese", "zh-Hans"],
]) {
  languages.upsert(l[0], { iso639: l[1] });
}

const releases = [];
const versions = [];
const games = [];

for (const lg of legacyGames) {
  const developerIds = [];
  const publisherIds = [];
  if (lg.developer) {
    const id = developers.upsert(lg.developer);
    if (id) developerIds.push(id);
  }
  if (lg.publisher) {
    const id = publishers.upsert(lg.publisher);
    if (id) publisherIds.push(id);
  }

  const genreIds = (lg.genres || [])
    .map((name) => genres.upsert(name))
    .filter(Boolean);
  const platformIds = (lg.platforms || [])
    .map((name) => platforms.upsert(name))
    .filter(Boolean);

  const modeIds = [];
  // Only set modes when we have signal — do not assume
  // Legacy has no multiplayer flags; leave optional undefined unless derived later

  const statusMap = {
    released: "released",
    early_access: "early-access",
    earlyaccess: "early-access",
    upcoming: "upcoming",
    cancelled: "cancelled",
    discontinued: "discontinued",
  };
  const st = statusMap[String(lg.status || "released").toLowerCase().replace(/\s+/g, "")] || "released";

  const game = {
    id: String(lg.id || lg.slug),
    slug: String(lg.slug),
    title: String(lg.title),
    alternativeTitles: lg.alternativeTitles || undefined,
    developerIds,
    publisherIds,
    studioIds: undefined,
    engineIds: undefined,
    genreIds,
    tagIds: [],
    modeIds: modeIds.length ? modeIds : undefined,
    platformIds,
    regionIds: undefined,
    languageIds: undefined,
    releaseDate: lg.release_date || lg.releaseDate || undefined,
    releaseYear: lg.release_year || undefined,
    updatedAt: catalog.stats?.generatedAt,
    status: st,
    multiplayer: undefined,
    singleplayer: undefined,
    coop: undefined,
    competitive: undefined,
    online: undefined,
    offline: undefined,
    description: lg.summary || undefined,
    rating:
      lg.metacritic != null
        ? { source: "Metacritic", score: Number(lg.metacritic), scale: 100 }
        : undefined,
    ageRatings: undefined,
    adultContent:
      lg.contentVisibility && lg.contentVisibility !== "safe"
        ? { notes: `visibility:${lg.contentVisibility}` }
        : undefined,
    extensions: lg.capabilities ? { capabilities: lg.capabilities } : undefined,
  };
  games.push(game);

  for (const pid of platformIds) {
    releases.push({
      id: `${game.id}__${pid}`,
      gameId: game.id,
      platformId: pid,
      regionId: undefined,
      releaseDate: game.releaseDate,
      versionLabel: undefined,
      notes: undefined,
    });
  }
}

const sourceUpdatedAt = catalog.stats?.sourceUpdatedAt || catalog.meta?.sourceUpdatedAt || catalog.stats?.generatedAt || new Date().toISOString();
const now = new Date().toISOString();

const database = {
  meta: {
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion: `global-db-${games.length}g`,
    identity: "Walkthruism Global Game Database",
    entityCounts: {
      games: games.length,
      publishers: publishers.all().length,
      developers: developers.all().length,
      studios: studios.all().length,
      platforms: platforms.all().length,
      engines: engines.all().length,
      genres: genres.all().length,
      tags: tags.all().length,
      modes: modes.all().length,
      regions: regions.all().length,
      languages: languages.all().length,
      releases: releases.length,
      versions: versions.length,
      franchises: 0,
      series: 0,
      relations: 0,
    },
  },
  games,
  publishers: publishers.all(),
  developers: developers.all(),
  studios: studios.all(),
  platforms: platforms.all(),
  engines: engines.all(),
  genres: genres.all(),
  tags: tags.all(),
  modes: modes.all(),
  regions: regions.all(),
  languages: languages.all(),
  releases,
  versions,
  franchises: [],
  series: [],
  relations: [],
};

await mkdir(outDir, { recursive: true });
await mkdir(publicDb, { recursive: true });

const files = [
  "games",
  "publishers",
  "developers",
  "studios",
  "platforms",
  "engines",
  "genres",
  "tags",
  "modes",
  "regions",
  "languages",
  "releases",
  "versions",
  "franchises",
  "series",
  "relations",
];

for (const key of files) {
  const payload = database[key];
  await writeFile(join(outDir, `${key}.json`), JSON.stringify(payload, null, 2) + "\n");
  await writeFile(join(publicDb, `${key}.json`), JSON.stringify(payload));
}

await writeFile(join(outDir, "database.json"), JSON.stringify(database));
await writeFile(join(publicDb, "database.json"), JSON.stringify(database));

// ——— DATA SIZE OPTIMIZATION: CHUNK GAMES IN DB ———
const dbGamesDir = join(publicDb, "games");
await mkdir(dbGamesDir, { recursive: true });

const dbChunkAM = [];
const dbChunkMZ = [];
const dbChunkNum = [];

for (const g of games) {
  const ch = (g.slug[0] || g.title[0] || "").toLowerCase();
  if (ch >= "a" && ch <= "l") {
    dbChunkAM.push(g);
  } else if (ch >= "m" && ch <= "z") {
    dbChunkMZ.push(g);
  } else {
    dbChunkNum.push(g);
  }
  await writeFile(join(dbGamesDir, `${g.slug}.json`), JSON.stringify(g));
}

await writeFile(join(dbGamesDir, "a-m.json"), JSON.stringify(dbChunkAM));
await writeFile(join(dbGamesDir, "m-z.json"), JSON.stringify(dbChunkMZ));
await writeFile(join(dbGamesDir, "0-9.json"), JSON.stringify(dbChunkNum));
await writeFile(join(dbGamesDir, "a-z.json"), JSON.stringify(games));

const dbGamesManifest = {
  total: games.length,
  generatedAt: database.meta.generatedAt,
  sourceUpdatedAt: database.meta.sourceUpdatedAt,
  datasetVersion: database.meta.datasetVersion,
  chunks: {
    "a-m": { count: dbChunkAM.length, file: "/walkthruism/data/db/games/a-m.json", range: "a-m" },
    "m-z": { count: dbChunkMZ.length, file: "/walkthruism/data/db/games/m-z.json", range: "m-z" },
    "0-9": { count: dbChunkNum.length, file: "/walkthruism/data/db/games/0-9.json", range: "0-9" },
    "a-z": { count: games.length, file: "/walkthruism/data/db/games/a-z.json", range: "a-z" },
  },
  updatedAt: database.meta.generatedAt,
};
await writeFile(join(dbGamesDir, "manifest.json"), JSON.stringify(dbGamesManifest));
await writeFile(
  join(outDir, "index.ts"),
  `/* generated — do not edit */
import database from "./database.json";
export type { Game, Publisher, Developer, Platform, Genre } from "@/lib/walkthruism/db/schema";
export default database as typeof database;
export const games = database.games;
export const publishers = database.publishers;
export const developers = database.developers;
export const platforms = database.platforms;
export const genres = database.genres;
`,
);

console.log("[global-db]", JSON.stringify(database.meta.entityCounts));
console.log("[global-db] wrote", outDir);
