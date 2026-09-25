#!/usr/bin/env node
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePath = join(root, "src/data/walkthruism/source/currency.json");
const outDir = join(root, "src/data/walkthruism/currency");
const publicDir = join(root, "public/walkthruism/data/currency");

let rows = [];
try {
  const raw = JSON.parse(await readFile(sourcePath, "utf8"));
  rows = Array.isArray(raw) ? raw : raw.profiles || [];
} catch {
  rows = [];
}

const cleaned = [];
for (const p of rows) {
  if (!p?.id || !p?.gameSlug || !p?.gameId || !p?.currencyName || !p?.currencyPerPull) {
    console.warn("[currency] skip invalid", p?.id);
    continue;
  }
  cleaned.push(p);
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
    datasetVersion: `currency-${cleaned.length}c`,
    count: cleaned.length,
    identity: "Walkthruism Gacha / Currency Module",
  },
  profiles: cleaned,
};

await mkdir(outDir, { recursive: true });
await mkdir(publicDir, { recursive: true });
await writeFile(join(outDir, "database.json"), JSON.stringify(database));
await writeFile(join(publicDir, "database.json"), JSON.stringify(database));

// ——— DATA SIZE OPTIMIZATION: SPLIT PER GAME (currency/game-id.json) ———
const currencyByGame = {};
for (const p of cleaned) {
  if (p.gameId) {
    (currencyByGame[p.gameId] ||= []).push(p);
  }
  if (p.gameSlug && p.gameSlug !== p.gameId) {
    (currencyByGame[p.gameSlug] ||= []).push(p);
  }
}

const byGameDir = join(outDir, "by-game");
await mkdir(byGameDir, { recursive: true });

for (const [gameKey, items] of Object.entries(currencyByGame)) {
  const payload = {
    gameId: items[0]?.gameId || gameKey,
    gameSlug: items[0]?.gameSlug || gameKey,
    count: items.length,
    profiles: items,
  };
  await writeFile(join(publicDir, `${gameKey}.json`), JSON.stringify(payload));
  await writeFile(join(byGameDir, `${gameKey}.json`), JSON.stringify(payload));
}

const currencyManifest = {
  totalCount: cleaned.length,
  gamesCount: Object.keys(currencyByGame).length,
  games: Object.keys(currencyByGame).map((k) => ({
    gameIdOrSlug: k,
    count: currencyByGame[k].length,
    file: `/walkthruism/data/currency/${k}.json`,
  })),
  updatedAt: database.meta.generatedAt,
};
await writeFile(join(publicDir, "manifest.json"), JSON.stringify(currencyManifest));

try {
  await readFile(sourcePath, "utf8");
} catch {
  await mkdir(join(root, "src/data/walkthruism/source"), { recursive: true });
  await writeFile(
    sourcePath,
    JSON.stringify(
      {
        profiles: [],
        _note:
          "Only games with real currency systems. Rates must come from documented income; calculator reads this file only.",
      },
      null,
      2,
    ) + "\n",
  );
}

console.log(`[currency] ${cleaned.length} profiles`);
