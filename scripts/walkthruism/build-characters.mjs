#!/usr/bin/env node
/**
 * Character/kit database — only from source JSON.
 * Empty is valid. Never invent characters for games without data.
 */
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePath = join(root, "src/data/walkthruism/source/characters.json");
const outDir = join(root, "src/data/walkthruism/characters");
const publicDir = join(root, "public/walkthruism/data/characters");

let characters = [];
try {
  const raw = JSON.parse(await readFile(sourcePath, "utf8"));
  characters = Array.isArray(raw) ? raw : raw.characters || [];
} catch {
  characters = [];
}

// Light validation
const cleaned = [];
const seen = new Set();
for (const c of characters) {
  if (!c?.id || !c?.slug || !c?.name || !c?.gameId || !c?.gameSlug) {
    console.warn("[characters] skip invalid row", c?.id || c?.slug);
    continue;
  }
  const key = `${c.gameSlug}::${c.slug}`;
  if (seen.has(key)) {
    console.warn("[characters] duplicate", key);
    continue;
  }
  seen.add(key);
  cleaned.push(c);
}

const byGame = {};
for (const c of cleaned) {
  (byGame[c.gameSlug] ||= []).push(c.slug);
}

let sourceUpdatedAt = new Date().toISOString();
try {
  const s = await stat(sourcePath);
  sourceUpdatedAt = s.mtime.toISOString();
} catch {}

const now = new Date().toISOString();
const database = {
  meta: {
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion: `characters-${cleaned.length}c`,
    count: cleaned.length,
    identity: "Walkthruism Character / Kit Database",
  },
  characters: cleaned,
  byGame,
};

await mkdir(outDir, { recursive: true });
await mkdir(publicDir, { recursive: true });
await writeFile(join(outDir, "database.json"), JSON.stringify(database));
await writeFile(join(publicDir, "database.json"), JSON.stringify(database));
await writeFile(join(outDir, "characters.json"), JSON.stringify(cleaned, null, 2) + "\n");

// ——— DATA SIZE OPTIMIZATION: SPLIT PER GAME (characters/game-id.json) ———
const charactersByGame = {};
for (const c of cleaned) {
  if (c.gameId) {
    (charactersByGame[c.gameId] ||= []).push(c);
  }
  if (c.gameSlug && c.gameSlug !== c.gameId) {
    (charactersByGame[c.gameSlug] ||= []).push(c);
  }
}

const byGameDir = join(outDir, "by-game");
await mkdir(byGameDir, { recursive: true });

for (const [gameKey, chars] of Object.entries(charactersByGame)) {
  const payload = {
    gameId: chars[0]?.gameId || gameKey,
    gameSlug: chars[0]?.gameSlug || gameKey,
    count: chars.length,
    characters: chars,
  };
  await writeFile(join(publicDir, `${gameKey}.json`), JSON.stringify(payload));
  await writeFile(join(byGameDir, `${gameKey}.json`), JSON.stringify(payload));
}

const charactersManifest = {
  totalCount: cleaned.length,
  gamesCount: Object.keys(charactersByGame).length,
  games: Object.keys(charactersByGame).map((k) => ({
    gameIdOrSlug: k,
    count: charactersByGame[k].length,
    file: `/walkthruism/data/characters/${k}.json`,
  })),
  updatedAt: database.meta.generatedAt,
};
await writeFile(join(publicDir, "manifest.json"), JSON.stringify(charactersManifest));

// Ensure empty source exists for editors
try {
  await readFile(sourcePath, "utf8");
} catch {
  await mkdir(join(root, "src/data/walkthruism/source"), { recursive: true });
  await writeFile(
    sourcePath,
    JSON.stringify(
      {
        characters: [],
        _note:
          "Add character rows only for games with hasCharacters / module kind character. Schema is extensible.",
      },
      null,
      2,
    ) + "\n",
  );
}

console.log(`[characters] ${cleaned.length} kits → characters/database.json`);
