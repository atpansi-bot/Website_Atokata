#!/usr/bin/env node
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePath = join(root, "src/data/walkthruism/source/updates.json");
const outDir = join(root, "src/data/walkthruism/updates");
const publicDir = join(root, "public/walkthruism/data/updates");

let rows = [];
try {
  const raw = JSON.parse(await readFile(sourcePath, "utf8"));
  rows = Array.isArray(raw) ? raw : raw.patches || raw.updates || [];
} catch {
  rows = [];
}

const cleaned = [];
const seen = new Set();
for (const p of rows) {
  if (!p?.id || !p?.slug || !p?.version || !p?.gameId || !p?.gameSlug) {
    console.warn("[updates] skip invalid", p?.id || p?.slug);
    continue;
  }
  const key = `${p.gameSlug}::${p.slug}`;
  if (seen.has(key)) continue;
  seen.add(key);
  cleaned.push(p);
}

cleaned.sort((a, b) => String(b.releasedAt || "").localeCompare(String(a.releasedAt || "")));

const byGame = {};
for (const p of cleaned) {
  (byGame[p.gameSlug] ||= []).push(p.slug);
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
    datasetVersion: `updates-${cleaned.length}p`,
    count: cleaned.length,
    identity: "Walkthruism Version / Patch Archive",
  },
  patches: cleaned,
  byGame,
};

await mkdir(outDir, { recursive: true });
await mkdir(publicDir, { recursive: true });
await writeFile(join(outDir, "database.json"), JSON.stringify(database));
await writeFile(join(publicDir, "database.json"), JSON.stringify(database));
await writeFile(join(outDir, "patches.json"), JSON.stringify(cleaned, null, 2) + "\n");

// ——— DATA SIZE OPTIMIZATION: SPLIT PER GAME (updates/game-id.json) ———
const updatesByGame = {};
for (const p of cleaned) {
  if (p.gameId) {
    (updatesByGame[p.gameId] ||= []).push(p);
  }
  if (p.gameSlug && p.gameSlug !== p.gameId) {
    (updatesByGame[p.gameSlug] ||= []).push(p);
  }
}

const byGameDir = join(outDir, "by-game");
await mkdir(byGameDir, { recursive: true });

for (const [gameKey, items] of Object.entries(updatesByGame)) {
  const payload = {
    gameId: items[0]?.gameId || gameKey,
    gameSlug: items[0]?.gameSlug || gameKey,
    count: items.length,
    patches: items,
  };
  await writeFile(join(publicDir, `${gameKey}.json`), JSON.stringify(payload));
  await writeFile(join(byGameDir, `${gameKey}.json`), JSON.stringify(payload));
}

const updatesManifest = {
  totalCount: cleaned.length,
  gamesCount: Object.keys(updatesByGame).length,
  games: Object.keys(updatesByGame).map((k) => ({
    gameIdOrSlug: k,
    count: updatesByGame[k].length,
    file: `/walkthruism/data/updates/${k}.json`,
  })),
  updatedAt: database.meta.generatedAt,
};
await writeFile(join(publicDir, "manifest.json"), JSON.stringify(updatesManifest));

try {
  await readFile(sourcePath, "utf8");
} catch {
  await mkdir(join(root, "src/data/walkthruism/source"), { recursive: true });
  await writeFile(
    sourcePath,
    JSON.stringify(
      {
        patches: [],
        _note:
          "Version/patch archive. Include changes[], charactersAdded, balanceChanges, bugFixes, events as needed.",
      },
      null,
      2,
    ) + "\n",
  );
}

console.log(`[updates] ${cleaned.length} patches`);
