#!/usr/bin/env node
/**
 * Runtime-agnostic source resolution (mirrors TypeScript adapters).
 * Priority: Sheets (env) → GitHub JSON/CSV → snapshot catalog.
 * External API never sole source; failures logged, not faked.
 */
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  saveValidatedSnapshot,
  loadValidatedSnapshot,
  writeFreshnessMetadata,
} from "./snapshot-manager.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = join(root, "src/data/walkthruism/source");
const generatedDir = join(root, "src/data/walkthruism/generated");

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

const notices = [];
let games = null;
let primarySource = "none";
let isSnapshotFallback = false;
let snapshotTimestamp = null;
let sourceStatus = "ok";

async function tryJson(path, label) {
  if (!(await exists(path))) {
    notices.push(`${label}: missing ${path}`);
    return null;
  }
  const parsed = JSON.parse(await readFile(path, "utf8"));
  const rows = Array.isArray(parsed) ? parsed : parsed.games;
  if (!Array.isArray(rows) || !rows.length) {
    notices.push(`${label}: empty`);
    return null;
  }
  return rows;
}

// 1) Sheets optional
const jsonUrl = process.env.SHEETS_GAMES_JSON_URL;
const csvUrl = process.env.SHEETS_GAMES_CSV_URL;
if (jsonUrl || csvUrl) {
  try {
    const res = await fetch(jsonUrl || csvUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (jsonUrl) {
      const data = await res.json();
      games = Array.isArray(data) ? data : data.games;
    } else {
      // leave CSV to pipeline.mjs — mark notice
      notices.push("google-sheets: CSV present — use pipeline.mjs for full parse");
    }
    if (games?.length) primarySource = "google-sheets";
    else notices.push("google-sheets: unavailable or empty");
  } catch (e) {
    notices.push(`google-sheets: failed — ${e.message}`);
  }
}

// 2) GitHub / Json
if (!games?.length) {
  games = await tryJson(join(sourceDir, "games.json"), "json/github");
  if (games?.length) primarySource = "github-json";
}

// 3) Snapshot Fallback
if (!games?.length) {
  const snapshotRes = await loadValidatedSnapshot("upstream sources offline or empty");
  if (snapshotRes?.games?.length) {
    games = snapshotRes.games;
    primarySource = snapshotRes.source;
    isSnapshotFallback = true;
    snapshotTimestamp = snapshotRes.freshness.snapshotTimestamp;
    sourceStatus = "unavailable";
    notices.push(snapshotRes.freshness.warning);
  }
}

// 4) External enrichment — non-SPOF
let enrichmentStatus = "skipped";
if (process.env.ENRICH_PUBLIC_API_URL) {
  try {
    const res = await fetch(process.env.ENRICH_PUBLIC_API_URL, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    enrichmentStatus = "ok";
    notices.push("external-api: reachable (merge handled in TS orchestrator / pipeline)");
  } catch (e) {
    enrichmentStatus = "unavailable";
    notices.push(`external-api: unavailable — ${e.message} (site continues on primary data)`);
  }
} else {
  notices.push("external-api: not configured (optional)");
}

if (!games?.length) {
  console.error("[load-sources] UNAVAILABLE — no valid data and no valid snapshot available");
  notices.forEach((n) => console.error("  ·", n));
  const now = new Date().toISOString();
  await writeFreshnessMetadata({
    generatedAt: now,
    sourceUpdatedAt: now,
    datasetVersion: "jamstack-0g",
    freshness: "unavailable",
    isSnapshotFallback: false,
    sourceStatus: "unavailable",
    primarySource: "none",
    lastCheckedAt: now,
    lastValidatedAt: null,
    snapshotTimestamp: null,
    itemCounts: { games: 0, guides: 0, genres: 0, platforms: 0, characters: 0 },
    warning: "All sources unavailable and no valid snapshot found.",
  });
  process.exit(1);
}

const now = new Date().toISOString();

// When live source was loaded successfully, save last-known-valid snapshot
if (!isSnapshotFallback && games.length > 0) {
  await saveValidatedSnapshot({
    games,
    source: primarySource,
    stages: {
      sourceUpdatedAt: now,
      datasetVersion: `jamstack-${games.length}g`,
    },
  });
}

const report = {
  generatedAt: now,
  sourceUpdatedAt: now,
  datasetVersion: `jamstack-${games.length}g`,
  primarySource,
  gameCount: games.length,
  enrichmentStatus,
  isSnapshotFallback,
  freshness: isSnapshotFallback ? "snapshot-fallback" : "live",
  snapshotTimestamp,
  sourceStatus,
  notices,
  fetchedAt: now,
};

await mkdir(generatedDir, { recursive: true });
await writeFile(join(generatedDir, "source-status.json"), JSON.stringify(report, null, 2));
console.log("[load-sources]", JSON.stringify(report, null, 2));
