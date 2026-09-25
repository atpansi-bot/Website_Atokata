#!/usr/bin/env node
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePath = join(root, "src/data/walkthruism/source/releases-tracker.json");
const outDir = join(root, "src/data/walkthruism/releases-tracker");
const publicDir = join(root, "public/walkthruism/data/releases-tracker");

let rows = [];
try {
  const raw = JSON.parse(await readFile(sourcePath, "utf8"));
  rows = Array.isArray(raw) ? raw : raw.releases || [];
} catch {
  rows = [];
}

const cleaned = [];
const seen = new Set();
for (const r of rows) {
  if (!r?.id || !r?.slug || !r?.title || !r?.kind || !r?.gameId || !r?.gameSlug) {
    console.warn("[releases-tracker] skip invalid", r?.id || r?.slug);
    continue;
  }
  const key = `${r.gameSlug}::${r.slug}`;
  if (seen.has(key)) continue;
  seen.add(key);
  cleaned.push(r);
}

cleaned.sort((a, b) => String(b.start || "").localeCompare(String(a.start || "")));

const byGame = {};
for (const r of cleaned) {
  (byGame[r.gameSlug] ||= []).push(r.slug);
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
    datasetVersion: `releases-${cleaned.length}r`,
    count: cleaned.length,
    identity: "Walkthruism Universal Release Tracker",
  },
  releases: cleaned,
  byGame,
};

await mkdir(outDir, { recursive: true });
await mkdir(publicDir, { recursive: true });
await writeFile(join(outDir, "database.json"), JSON.stringify(database));
await writeFile(join(publicDir, "database.json"), JSON.stringify(database));
await writeFile(join(outDir, "releases.json"), JSON.stringify(cleaned, null, 2) + "\n");

try {
  await readFile(sourcePath, "utf8");
} catch {
  await mkdir(join(root, "src/data/walkthruism/source"), { recursive: true });
  await writeFile(
    sourcePath,
    JSON.stringify(
      {
        releases: [],
        _note:
          "Universal calendar: use kind release|early-access|beta|expansion|dlc|season|patch for non-gacha; banner|phase|rerun + characterSlugs for gacha. Do not invent live schedules.",
      },
      null,
      2,
    ) + "\n",
  );
}

console.log(`[releases-tracker] ${cleaned.length} entries`);
