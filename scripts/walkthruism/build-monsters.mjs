#!/usr/bin/env node
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePath = join(root, "src/data/walkthruism/source/monsters.json");
const outDir = join(root, "src/data/walkthruism/monsters");
const publicDir = join(root, "public/walkthruism/data/monsters");

let rows = [];
try {
  const raw = JSON.parse(await readFile(sourcePath, "utf8"));
  rows = Array.isArray(raw) ? raw : raw.monsters || [];
} catch {
  rows = [];
}

const cleaned = [];
const seen = new Set();
for (const m of rows) {
  if (!m?.id || !m?.slug || !m?.name || !m?.gameId || !m?.gameSlug) {
    console.warn("[monsters] skip invalid", m?.id || m?.slug);
    continue;
  }
  const key = `${m.gameSlug}::${m.slug}`;
  if (seen.has(key)) continue;
  seen.add(key);
  // Normalize phases: ensure index order
  if (Array.isArray(m.phases)) {
    m.phases = [...m.phases].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  }
  cleaned.push(m);
}

const byGame = {};
for (const m of cleaned) {
  (byGame[m.gameSlug] ||= []).push(m.slug);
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
    datasetVersion: `monsters-${cleaned.length}m`,
    count: cleaned.length,
    identity: "Walkthruism Monster / Boss Archive",
  },
  monsters: cleaned,
  byGame,
};

await mkdir(outDir, { recursive: true });
await mkdir(publicDir, { recursive: true });
await writeFile(join(outDir, "database.json"), JSON.stringify(database));
await writeFile(join(publicDir, "database.json"), JSON.stringify(database));
await writeFile(join(outDir, "monsters.json"), JSON.stringify(cleaned, null, 2) + "\n");

// ——— DATA SIZE OPTIMIZATION: SPLIT PER GAME (monsters/game-id.json) ———
const monstersByGame = {};
for (const m of cleaned) {
  if (m.gameId) {
    (monstersByGame[m.gameId] ||= []).push(m);
  }
  if (m.gameSlug && m.gameSlug !== m.gameId) {
    (monstersByGame[m.gameSlug] ||= []).push(m);
  }
}

const byGameDir = join(outDir, "by-game");
await mkdir(byGameDir, { recursive: true });

for (const [gameKey, items] of Object.entries(monstersByGame)) {
  const payload = {
    gameId: items[0]?.gameId || gameKey,
    gameSlug: items[0]?.gameSlug || gameKey,
    count: items.length,
    monsters: items,
  };
  await writeFile(join(publicDir, `${gameKey}.json`), JSON.stringify(payload));
  await writeFile(join(byGameDir, `${gameKey}.json`), JSON.stringify(payload));
}

const monstersManifest = {
  totalCount: cleaned.length,
  gamesCount: Object.keys(monstersByGame).length,
  games: Object.keys(monstersByGame).map((k) => ({
    gameIdOrSlug: k,
    count: monstersByGame[k].length,
    file: `/walkthruism/data/monsters/${k}.json`,
  })),
  updatedAt: database.meta.generatedAt,
};
await writeFile(join(publicDir, "manifest.json"), JSON.stringify(monstersManifest));

try {
  await readFile(sourcePath, "utf8");
} catch {
  await mkdir(join(root, "src/data/walkthruism/source"), { recursive: true });
  await writeFile(
    sourcePath,
    JSON.stringify(
      {
        monsters: [],
        _note:
          "Boss multi-phase: use phases[].index 1,2,3 with per-phase HP/res/mechanics. Only for games with hasBosses/hasEnemies.",
      },
      null,
      2,
    ) + "\n",
  );
}

console.log(`[monsters] ${cleaned.length} entries`);
