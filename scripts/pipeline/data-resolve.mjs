#!/usr/bin/env node
/**
 * PIPELINE STAGE: DATA RESOLVE
 *
 * Resolves relational references and foreign keys:
 * - Maps games <-> genres
 * - Maps games <-> platforms
 * - Associates characters, stages, guides, monsters to parent games
 * - Emits unified relational database to:
 *     - src/data/walkthruism/generated/catalog.json
 *     - public/walkthruism/data/db/database.json
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = join(root, "src/data/walkthruism/source");
const generatedDir = join(root, "src/data/walkthruism/generated");
const publicDbDir = join(root, "public/walkthruism/data/db");

async function readJsonSafe(filePath, fallback = []) {
  if (!existsSync(filePath)) return fallback;
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : (parsed.characters || parsed.guides || parsed.genres || parsed.platforms || fallback);
  } catch {
    return fallback;
  }
}

async function runDataResolve() {
  console.log("=================================================");
  console.log("🔗 PIPELINE: DATA RESOLVE");
  console.log("Resolving foreign keys & entity relationships");
  console.log("=================================================");

  await mkdir(generatedDir, { recursive: true });
  await mkdir(publicDbDir, { recursive: true });

  const gamesPath = existsSync(join(generatedDir, "normalized-games.json"))
    ? join(generatedDir, "normalized-games.json")
    : join(sourceDir, "games.json");

  const rawGames = await readJsonSafe(gamesPath, []);
  const genres = await readJsonSafe(join(sourceDir, "genres.json"), []);
  const platforms = await readJsonSafe(join(sourceDir, "platforms.json"), []);
  const guides = await readJsonSafe(join(sourceDir, "guides.json"), []);
  const characters = await readJsonSafe(join(sourceDir, "characters.json"), []);

  const genreNameMap = new Map(genres.map((g) => [g.name.toLowerCase(), g]));
  const platformNameMap = new Map(platforms.map((p) => [p.name.toLowerCase(), p]));

  // Resolve links for each game
  const resolvedGames = rawGames.map((game) => {
    const matchedGenres = (game.genres || [])
      .map((name) => genreNameMap.get(String(name).toLowerCase()))
      .filter(Boolean)
      .map((g) => ({ id: g.id, name: g.name, slug: g.slug || g.id }));

    const matchedPlatforms = (game.platforms || [])
      .map((name) => platformNameMap.get(String(name).toLowerCase()))
      .filter(Boolean)
      .map((p) => ({ id: p.id, name: p.name, slug: p.slug || p.id, family: p.family }));

    const gameGuides = guides.filter(
      (gd) => gd.gameSlug === game.slug || gd.game_id === game.id || gd.game_slug === game.slug,
    );

    const gameCharacters = characters.filter(
      (c) => c.gameSlug === game.slug || c.gameId === game.id || c.game_slug === game.slug,
    );

    return {
      ...game,
      resolvedGenres: matchedGenres,
      resolvedPlatforms: matchedPlatforms,
      guidesCount: gameGuides.length,
      charactersCount: gameCharacters.length,
    };
  });

  const catalog = {
    metadata: {
      generatedAt: new Date().toISOString(),
      datasetVersion: "v1.0.0",
      totalGames: resolvedGames.length,
      totalGenres: genres.length,
      totalPlatforms: platforms.length,
      totalGuides: guides.length,
      totalCharacters: characters.length,
    },
    games: resolvedGames,
    genres,
    platforms,
    guides,
    characters,
  };

  // 1. Write internal generated catalog
  await writeFile(
    join(generatedDir, "catalog.json"),
    JSON.stringify(catalog, null, 2),
    "utf8",
  );

  // 2. Write public relational database
  await writeFile(
    join(publicDbDir, "database.json"),
    JSON.stringify(catalog, null, 2),
    "utf8",
  );

  console.log(`✔ [DATA RESOLVE SUCCESS] Resolved ${resolvedGames.length} games with ${genres.length} genres and ${platforms.length} platforms.`);
  console.log("✔ Catalog written to generated/catalog.json and public/walkthruism/data/db/database.json\n");
}

runDataResolve().catch((err) => {
  console.error("[data:resolve] Fatal error:", err);
  process.exit(1);
});
