#!/usr/bin/env node
/**
 * Local data ingest — no Google Sheets secret required.
 *
 * Priority:
 * 1. src/data/walkthruism/source/games.json  (or walkthruism/src/data/source/games.json)
 * 2. same folder games.csv
 *
 * Writes normalized source for the static pipeline / ensure-catalog.
 */
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const candidates = [
  join(root, "src/data/walkthruism/source"),
  join(root, "walkthruism/src/data/source"),
  join(root, "public/walkthruism/data"),
];

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  if (!lines.length) return [];
  const split = (line) => {
    const cols = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (q && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = !q;
      } else if (ch === "," && !q) {
        cols.push(cur);
        cur = "";
      } else cur += ch;
    }
    cols.push(cur);
    return cols.map((c) => c.trim());
  };
  const headers = split(lines[0]);
  return lines.slice(1).filter(Boolean).map((line) => {
    const cols = split(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = cols[i] ?? "";
    });
    return row;
  });
}

function normalizeGame(row) {
  const splitList = (v) =>
    String(v || "")
      .split(/[|;]/)
      .map((s) => s.trim())
      .filter(Boolean);
  const year = Number(row.release_year);
  const meta = row.metacritic === "" || row.metacritic == null ? null : Number(row.metacritic);
  return {
    id: String(row.id || row.slug || "").trim(),
    slug: String(row.slug || "").trim(),
    title: String(row.title || "").trim(),
    release_year: Number.isFinite(year) ? year : 0,
    developer: String(row.developer || "").trim(),
    publisher: String(row.publisher || "").trim(),
    summary: String(row.summary || "").trim(),
    metacritic: Number.isFinite(meta) ? meta : null,
    series_id: row.series_id ? String(row.series_id) : null,
    genres: Array.isArray(row.genres) ? row.genres : splitList(row.genres),
    platforms: Array.isArray(row.platforms) ? row.platforms : splitList(row.platforms),
    status: row.status || "released",
    contentVisibility: row.contentVisibility || "safe",
  };
}

let games = null;
let sourceLabel = "";

for (const dir of candidates) {
  const jsonPath = join(dir, "games.json");
  const csvPath = join(dir, "games.csv");
  if (await exists(jsonPath)) {
    const raw = JSON.parse(await readFile(jsonPath, "utf8"));
    const arr = Array.isArray(raw) ? raw : raw.games;
    if (Array.isArray(arr) && arr.length) {
      games = arr.map(normalizeGame);
      sourceLabel = jsonPath;
      break;
    }
  }
  if (await exists(csvPath)) {
    const rows = parseCsv(await readFile(csvPath, "utf8"));
    if (rows.length) {
      games = rows.map(normalizeGame);
      sourceLabel = csvPath;
      break;
    }
  }
}

if (!games?.length) {
  console.error("[ingest-local] no games.json or games.csv found under source paths");
  process.exit(1);
}

const outDir = join(root, "src/data/walkthruism/source");
await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, "games.json"), JSON.stringify(games, null, 2) + "\n");

// Keep public CSV mirror for editors
const pub = join(root, "public/walkthruism/data");
await mkdir(pub, { recursive: true });
await writeFile(join(pub, "games.json"), JSON.stringify(games, null, 2) + "\n");

console.log(`[ingest-local] OK ${games.length} games from ${sourceLabel}`);
