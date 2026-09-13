#!/usr/bin/env node
/**
 * External enrichment — FreeToGame only (optional, non-SPOF).
 * Build/CI only. No browser calls. No invented catalog rows.
 */
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const generatedDir = join(root, "src/data/walkthruism/generated");
const sourceDir = join(root, "src/data/walkthruism/source");
const cachePath = join(generatedDir, "enrichment-cache.json");
const reportPath = join(generatedDir, "enrichment-status.json");

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normTitle(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function loadGames() {
  for (const p of [join(sourceDir, "games.json"), join(generatedDir, "catalog.json")]) {
    if (!(await exists(p))) continue;
    const data = JSON.parse(await readFile(p, "utf8"));
    const rows = Array.isArray(data) ? data : data.games;
    if (Array.isArray(rows) && rows.length) return rows;
  }
  return [];
}

const notices = [];
const games = await loadGames();
if (!games.length) {
  console.log("[enrich] no games — skip");
  process.exit(0);
}

if (process.env.ENRICH_FREETOGAME === "0") {
  notices.push("freetogame: disabled");
  await mkdir(generatedDir, { recursive: true });
  await writeFile(reportPath, JSON.stringify({ status: "skipped", notices, at: new Date().toISOString() }, null, 2));
  console.log("[enrich] skipped");
  process.exit(0);
}

let f2g = new Map();
try {
  const res = await fetch("https://www.freetogame.com/api/games", {
    headers: { "User-Agent": "WalkthruismBuild/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  for (const g of await res.json()) {
    f2g.set(normTitle(g.title), g);
  }
  notices.push(`freetogame: index ${f2g.size}`);
} catch (e) {
  notices.push(`freetogame: unavailable — ${e.message}`);
  await mkdir(generatedDir, { recursive: true });
  await writeFile(reportPath, JSON.stringify({ status: "unavailable", notices, at: new Date().toISOString() }, null, 2));
  console.log("[enrich]", notices.join(" | "));
  process.exit(0);
}

const hits = {};
let touched = 0;
const merged = games.map((g) => {
  const hit = f2g.get(normTitle(g.title));
  if (!hit) return g;
  const key = g.slug || slugify(g.title);
  hits[key] = { provider: "freetogame", externalId: String(hit.id), title: hit.title };
  touched++;
  const ext = { ...(g.extensions || {}) };
  const links = [...(ext.links || [])];
  const add = (label, href) => {
    if (href && !links.some((l) => l.href === href)) links.push({ label, href });
  };
  add("Play", hit.game_url);
  add("FreeToGame", hit.freetogame_profile_url);
  ext.links = links;
  ext.enrichment = { provider: "freetogame", externalId: String(hit.id), fetchedAt: new Date().toISOString() };
  return {
    ...g,
    extensions: ext,
    businessModels: g.businessModels || ["Free-to-Play"],
  };
});

await mkdir(generatedDir, { recursive: true });
await writeFile(cachePath, JSON.stringify({ fetchedAt: new Date().toISOString(), hits, notices }, null, 2));
await writeFile(
  reportPath,
  JSON.stringify({ status: "ok", notices, hitCount: Object.keys(hits).length, gamesTouched: touched, at: new Date().toISOString() }, null, 2),
);
await writeFile(join(sourceDir, "games.json"), JSON.stringify(merged, null, 2) + "\n");
console.log(`[enrich] hits=${Object.keys(hits).length} touched=${touched}`);
notices.forEach((n) => console.log("  ·", n));
