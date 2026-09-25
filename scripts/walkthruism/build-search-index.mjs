#!/usr/bin/env node
/**
 * SEARCH INDEX generation (build-time only)
 *
 * Emits compact indexes — never the full relational database — for browser search:
 *   games-index.json
 *   characters-index.json
 *   weapons-index.json
 *   guides-index.json
 *   global-index.json   (manifest + optional tiny cross-type entries)
 *
 * Chunking: when a type exceeds CHUNK_THRESHOLD, split by first letter under
 *   public/walkthruism/data/search/chunks/{type}/
 *
 * Client must lazy-load only the type (and letter) needed.
 */
import { readFile, writeFile, mkdir, readdir, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const dbPath = join(root, "src/data/walkthruism/db/database.json");
const catalogPath = join(root, "src/data/walkthruism/generated/catalog.json");
const sourceGuides = join(root, "src/data/walkthruism/source/guides.json");
const charactersDir = join(root, "src/data/walkthruism/characters");
const universalDir = join(root, "src/data/walkthruism/universal");
const outSearch = join(root, "src/data/walkthruism/search");
const publicSearch = join(root, "public/walkthruism/data/search");
const publicData = join(root, "public/walkthruism/data");

const CHUNK_THRESHOLD = 80; // documents per type before letter-chunking
const CHUNK_SIZE_SOFT = 40;

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function readJsonSafe(p, fallback) {
  try {
    return JSON.parse(await readFile(p, "utf8"));
  } catch {
    return fallback;
  }
}

function byId(arr) {
  return new Map((arr || []).map((x) => [x.id, x]));
}

function names(ids, map) {
  return (ids || []).map((id) => map.get(id)?.name || id).filter(Boolean);
}

function letterKey(title) {
  const c = String(title || "")
    .trim()
    .charAt(0)
    .toUpperCase();
  if (c >= "A" && c <= "Z") return c;
  return "#";
}

function haystack(...parts) {
  return parts
    .flat()
    .filter(Boolean)
    .map(String)
    .join(" ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Compact game doc — no full description dump beyond short summary */
function gameDoc(g, maps) {
  const publisherNames = names(g.publisherIds, maps.publishers);
  const developerNames = names(g.developerIds, maps.developers);
  const studioNames = names(g.studioIds, maps.studios);
  const engineNames = names(g.engineIds, maps.engines);
  const genreNames = names(g.genreIds, maps.genres);
  const tagNames = names(g.tagIds, maps.tags);
  const platformNames = names(g.platformIds, maps.platforms);
  const alt = g.alternativeTitles || [];
  return {
    type: "game",
    id: g.id,
    slug: g.slug,
    title: g.title,
    alternativeTitles: alt,
    developers: developerNames,
    publishers: publisherNames,
    studios: studioNames,
    engines: engineNames,
    genres: genreNames,
    tags: tagNames,
    platforms: platformNames,
    releaseYear: g.releaseYear ?? (g.releaseDate ? Number(String(g.releaseDate).slice(0, 4)) : null),
    status: g.status || "released",
    ratingScore: g.rating?.score ?? g.metacritic ?? null,
    contentVisibility: g.contentVisibility || "safe",
    haystack: haystack(
      g.title,
      alt,
      developerNames,
      publisherNames,
      studioNames,
      engineNames,
      genreNames,
      tagNames,
      platformNames,
    ),
  };
}

function guideDoc(g) {
  return {
    type: "guide",
    id: g.id || g.slug,
    slug: g.slug,
    title: g.title,
    gameSlug: g.gameSlug || g.game || null,
    category: g.category || null,
    tags: g.tags || [],
    difficulty: g.difficulty || null,
    haystack: haystack(g.title, g.summary, g.category, g.tags, g.gameSlug),
  };
}

function characterDoc(c) {
  return {
    type: "character",
    id: c.id || c.slug,
    slug: c.slug || c.id,
    name: c.name || c.title,
    gameSlug: c.gameSlug || c.gameId || null,
    rarity: c.rarity ?? null,
    element: c.element || null,
    role: c.role || null,
    haystack: haystack(c.name, c.title, c.gameSlug, c.element, c.role, c.tags),
  };
}

function weaponDoc(w) {
  return {
    type: "weapon",
    id: w.id || w.slug,
    slug: w.slug || w.id,
    name: w.name || w.title,
    gameSlug: w.gameSlug || w.gameId || null,
    typeName: w.type || w.weaponType || null,
    rarity: w.rarity ?? null,
    haystack: haystack(w.name, w.title, w.gameSlug, w.type, w.weaponType, w.tags),
  };
}

async function loadCharacters() {
  const out = [];
  // universal entities
  const entities = await readJsonSafe(join(universalDir, "entities.json"), []);
  if (Array.isArray(entities)) {
    for (const e of entities) {
      if (e?.kind === "character" || e?.entityType === "character") out.push(e);
    }
  }
  // optional characters/*.json
  if (await exists(charactersDir)) {
    for (const f of await readdir(charactersDir)) {
      if (!f.endsWith(".json")) continue;
      const data = await readJsonSafe(join(charactersDir, f), null);
      if (Array.isArray(data)) out.push(...data);
      else if (data?.characters) out.push(...data.characters);
    }
  }
  return out;
}

async function loadWeapons() {
  const out = [];
  const entities = await readJsonSafe(join(universalDir, "entities.json"), []);
  if (Array.isArray(entities)) {
    for (const e of entities) {
      if (e?.kind === "weapon" || e?.entityType === "weapon") out.push(e);
    }
  }
  const weaponsPath = join(root, "src/data/walkthruism/weapons");
  if (await exists(weaponsPath)) {
    for (const f of await readdir(weaponsPath)) {
      if (!f.endsWith(".json")) continue;
      const data = await readJsonSafe(join(weaponsPath, f), null);
      if (Array.isArray(data)) out.push(...data);
      else if (data?.weapons) out.push(...data.weapons);
    }
  }
  return out;
}

async function writeChunks(type, docs) {
  const chunkDir = join(publicSearch, "chunks", type);
  await mkdir(chunkDir, { recursive: true });
  const byLetter = {};
  for (const d of docs) {
    const title = d.title || d.name || d.slug || "";
    const k = letterKey(title);
    (byLetter[k] ||= []).push(d);
  }
  const manifest = { type, chunked: true, letters: {}, total: docs.length };
  for (const [letter, items] of Object.entries(byLetter)) {
    const file = `search-${letter}.json`;
    await writeFile(join(chunkDir, file), JSON.stringify({ type, letter, documents: items }));
    manifest.letters[letter] = { file, count: items.length };
  }
  await writeFile(join(chunkDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  return manifest;
}

async function main() {
  await mkdir(outSearch, { recursive: true });
  await mkdir(publicSearch, { recursive: true });
  await mkdir(publicData, { recursive: true });

  const db = await readJsonSafe(dbPath, { games: [] });
  const catalog = await readJsonSafe(catalogPath, { games: [], guides: [] });

  const maps = {
    publishers: byId(db.publishers),
    developers: byId(db.developers),
    studios: byId(db.studios),
    engines: byId(db.engines || []),
    genres: byId(db.genres || catalog.genres),
    tags: byId(db.tags),
    platforms: byId(db.platforms || catalog.platforms),
  };

  // Prefer generated catalog when present (even if empty — WIP catalog must not pull legacy db rows)
  const gamesSrc = Array.isArray(catalog.games)
    ? catalog.games
    : db.games || [];

  const gamesIndex = gamesSrc.map((g) => {
    // catalog list items may already be flat
    if (g.publisherIds || g.developerIds) return gameDoc(g, maps);
    return {
      type: "game",
      id: g.id || g.slug,
      slug: g.slug,
      title: g.title,
      alternativeTitles: g.alternativeTitles || [],
      developers: g.developers || (g.developer ? [g.developer] : []),
      publishers: g.publishers || (g.publisher ? [g.publisher] : []),
      studios: g.studios || [],
      engines: g.engines || [],
      genres: g.genres || [],
      tags: g.tags || [],
      platforms: g.platforms || [],
      releaseYear: g.release_year ?? g.releaseYear ?? null,
      status: g.status || "released",
      ratingScore: g.metacritic ?? g.ratingScore ?? null,
      contentVisibility: g.contentVisibility || "safe",
      haystack: haystack(
        g.title,
        g.developer,
        g.publisher,
        g.summary,
        g.genres,
        g.platforms,
      ),
    };
  });

  const guidesSrc =
    (Array.isArray(catalog.guides) && catalog.guides.length
      ? catalog.guides
      : await readJsonSafe(sourceGuides, [])) || [];
  const guidesIndex = (Array.isArray(guidesSrc) ? guidesSrc : []).map(guideDoc);

  const charactersIndex = (await loadCharacters()).map(characterDoc);
  const weaponsIndex = (await loadWeapons()).map(weaponDoc);

  // Content-mode splits for games (safe payload default)
  const safeGames = gamesIndex.filter((d) => d.contentVisibility === "safe" || !d.contentVisibility);
  const matureGames = gamesIndex.filter((d) => d.contentVisibility === "mature");
  const adultGames = gamesIndex.filter((d) => d.contentVisibility === "adult");

  async function writeIndex(name, documents, { chunk = true } = {}) {
    const payload = {
      type: name.replace(/-index$/, ""),
      version: 1,
      generatedAt: new Date().toISOString(),
      count: documents.length,
      documents,
    };
    // Module-side copy (SSR / import when small)
    await writeFile(join(outSearch, `${name}.json`), JSON.stringify(payload));
    // Public CDN copy
    await writeFile(join(publicSearch, `${name}.json`), JSON.stringify(payload));
    // Legacy path used by older loaders
    if (name === "games-index") {
      const clientShape = {
        meta: {
          documentCount: documents.length,
          generatedAt: payload.generatedAt,
          visibility: "safe",
        },
        documents: documents.filter((d) => d.contentVisibility === "safe" || !d.contentVisibility),
      };
      await writeFile(join(outSearch, "games-search-index.json"), JSON.stringify(clientShape));
      await writeFile(join(publicData, "games-search-index.json"), JSON.stringify(payload));
      await writeFile(join(publicData, "search-index.json"), JSON.stringify(documents));
      await writeFile(join(publicSearch, "safe.json"), JSON.stringify({ documents: safeGames }));
      await writeFile(join(publicSearch, "mature.json"), JSON.stringify({ documents: matureGames }));
      await writeFile(join(publicSearch, "adult.json"), JSON.stringify({ documents: adultGames }));
    }

    let chunkManifest = null;
    if (chunk && documents.length > CHUNK_THRESHOLD) {
      chunkManifest = await writeChunks(payload.type, documents);
    }
    return { name, count: documents.length, chunked: Boolean(chunkManifest), chunkManifest };
  }

  const results = [];
  results.push(await writeIndex("games-index", gamesIndex));
  results.push(await writeIndex("characters-index", charactersIndex));
  results.push(await writeIndex("weapons-index", weaponsIndex));
  results.push(await writeIndex("guides-index", guidesIndex));

  // Global: lightweight pointers only — not full docs of every type
  const globalEntries = [
    ...gamesIndex.map((d) => ({
      type: "game",
      id: d.id,
      slug: d.slug,
      title: d.title,
      haystack: d.haystack,
    })),
    ...guidesIndex.map((d) => ({
      type: "guide",
      id: d.id,
      slug: d.slug,
      title: d.title,
      haystack: d.haystack,
    })),
    ...charactersIndex.map((d) => ({
      type: "character",
      id: d.id,
      slug: d.slug,
      title: d.name,
      haystack: d.haystack,
    })),
    ...weaponsIndex.map((d) => ({
      type: "weapon",
      id: d.id,
      slug: d.slug,
      title: d.name,
      haystack: d.haystack,
    })),
  ];

  let sourceUpdatedAt = new Date().toISOString();
  try {
    const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
    if (catalog?.stats?.sourceUpdatedAt) sourceUpdatedAt = catalog.stats.sourceUpdatedAt;
    else if (catalog?.meta?.sourceUpdatedAt) sourceUpdatedAt = catalog.meta.sourceUpdatedAt;
    else if (catalog?.stats?.generatedAt) sourceUpdatedAt = catalog.stats.generatedAt;
  } catch {}

  const now = new Date().toISOString();
  const datasetVersion = `search-index-${gamesIndex.length}g`;

  const globalPayload = {
    type: "global",
    version: 1,
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion,
    count: globalEntries.length,
    /** Full global list only if small; otherwise client uses per-type indexes */
    documents: globalEntries.length <= CHUNK_THRESHOLD ? globalEntries : [],
    totals: {
      games: gamesIndex.length,
      guides: guidesIndex.length,
      characters: charactersIndex.length,
      weapons: weaponsIndex.length,
    },
    indexes: {
      games: {
        file: "games-index.json",
        count: gamesIndex.length,
        chunked: gamesIndex.length > CHUNK_THRESHOLD,
      },
      guides: {
        file: "guides-index.json",
        count: guidesIndex.length,
        chunked: guidesIndex.length > CHUNK_THRESHOLD,
      },
      characters: {
        file: "characters-index.json",
        count: charactersIndex.length,
        chunked: charactersIndex.length > CHUNK_THRESHOLD,
      },
      weapons: {
        file: "weapons-index.json",
        count: weaponsIndex.length,
        chunked: weaponsIndex.length > CHUNK_THRESHOLD,
      },
    },
  };
  await writeFile(join(outSearch, "global-index.json"), JSON.stringify(globalPayload, null, 2));
  await writeFile(join(publicSearch, "global-index.json"), JSON.stringify(globalPayload));
  await writeFile(
    join(publicSearch, "manifest.json"),
    JSON.stringify({
      generatedAt: now,
      sourceUpdatedAt,
      datasetVersion,
      indexes: globalPayload.indexes,
    }),
  );

  // fuse options stay committed
  console.log(
    "[search-index]",
    results.map((r) => `${r.name}=${r.count}${r.chunked ? "(chunked)" : ""}`).join(" "),
    `global=${globalEntries.length}`,
  );
}

main().catch((e) => {
  console.error("[search-index]", e);
  process.exit(1);
});
