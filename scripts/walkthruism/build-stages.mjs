#!/usr/bin/env node
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePath = join(root, "src/data/walkthruism/source/stages.json");
const outDir = join(root, "src/data/walkthruism/stages");
const publicDir = join(root, "public/walkthruism/data/stages");

let rows = [];
try {
  const raw = JSON.parse(await readFile(sourcePath, "utf8"));
  rows = Array.isArray(raw) ? raw : raw.stages || [];
} catch {
  rows = [];
}

const cleaned = [];
const seen = new Set();
for (const s of rows) {
  if (!s?.id || !s?.slug || !s?.name || !s?.gameId || !s?.gameSlug) {
    console.warn("[stages] skip invalid", s?.id || s?.slug);
    continue;
  }
  const key = `${s.gameSlug}::${s.slug}`;
  if (seen.has(key)) continue;
  seen.add(key);
  cleaned.push(s);
}

const byGame = {};
for (const s of cleaned) {
  (byGame[s.gameSlug] ||= []).push(s.slug);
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
    datasetVersion: `stages-${cleaned.length}s`,
    count: cleaned.length,
    identity: "Walkthruism Stage / Map Database",
  },
  stages: cleaned,
  byGame,
};

await mkdir(outDir, { recursive: true });
await mkdir(publicDir, { recursive: true });
await writeFile(join(outDir, "database.json"), JSON.stringify(database));
await writeFile(join(publicDir, "database.json"), JSON.stringify(database));
await writeFile(join(outDir, "stages.json"), JSON.stringify(cleaned, null, 2) + "\n");

// ——— DATA SIZE OPTIMIZATION: SPLIT PER GAME (stages/game-id.json) ———
const stagesByGame = {};
for (const s of cleaned) {
  if (s.gameId) {
    (stagesByGame[s.gameId] ||= []).push(s);
  }
  if (s.gameSlug && s.gameSlug !== s.gameId) {
    (stagesByGame[s.gameSlug] ||= []).push(s);
  }
}

const byGameDir = join(outDir, "by-game");
await mkdir(byGameDir, { recursive: true });

for (const [gameKey, items] of Object.entries(stagesByGame)) {
  const payload = {
    gameId: items[0]?.gameId || gameKey,
    gameSlug: items[0]?.gameSlug || gameKey,
    count: items.length,
    stages: items,
  };
  await writeFile(join(publicDir, `${gameKey}.json`), JSON.stringify(payload));
  await writeFile(join(byGameDir, `${gameKey}.json`), JSON.stringify(payload));
}

const stagesManifest = {
  totalCount: cleaned.length,
  gamesCount: Object.keys(stagesByGame).length,
  games: Object.keys(stagesByGame).map((k) => ({
    gameIdOrSlug: k,
    count: stagesByGame[k].length,
    file: `/walkthruism/data/stages/${k}.json`,
  })),
  updatedAt: database.meta.generatedAt,
};
await writeFile(join(publicDir, "manifest.json"), JSON.stringify(stagesManifest));

try {
  await readFile(sourcePath, "utf8");
} catch {
  await mkdir(join(root, "src/data/walkthruism/source"), { recursive: true });
  await writeFile(
    sourcePath,
    JSON.stringify(
      {
        stages: [],
        _note: "Only for games with hasStages/hasMaps/hasLocations/hasDungeons.",
      },
      null,
      2,
    ) + "\n",
  );
}

console.log(`[stages] ${cleaned.length} entries`);
