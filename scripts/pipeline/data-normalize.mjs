#!/usr/bin/env node
/**
 * PIPELINE STAGE: DATA NORMALIZE
 *
 * Normalizes raw records into canonical formats:
 * - Sanitizes slugs to valid URL kebab-case
 * - Casts numeric types (release_year, metacritic) safely
 * - Splits and normalizes genres and platforms arrays
 * - Enforces standard statuses and content visibility
 * - Writes normalized dataset to src/data/walkthruism/generated/normalized-games.json
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = join(root, "src/data/walkthruism/source");
const generatedDir = join(root, "src/data/walkthruism/generated");

function toKebabCase(str) {
  if (!str) return "";
  return String(str)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeList(val) {
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  if (typeof val === "string") {
    return val
      .split(/[,;|]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

async function runDataNormalize() {
  console.log("=================================================");
  console.log("⚙️ PIPELINE: DATA NORMALIZE");
  console.log("Normalizing fields, slugs, genres & platforms");
  console.log("=================================================");

  await mkdir(generatedDir, { recursive: true });

  const rawGames = JSON.parse(await readFile(join(sourceDir, "games.json"), "utf8"));
  const gamesList = Array.isArray(rawGames) ? rawGames : (rawGames.games || []);

  const normalized = gamesList.map((g) => {
    const rawSlug = g.slug || g.id || g.title;
    const cleanSlug = toKebabCase(rawSlug);
    const year = Number(g.release_year);
    const meta = Number(g.metacritic);

    return {
      id: cleanSlug,
      slug: cleanSlug,
      title: String(g.title || cleanSlug).trim(),
      release_year: Number.isFinite(year) && year >= 1970 ? year : 2020,
      developer: String(g.developer || "").trim(),
      publisher: String(g.publisher || "").trim(),
      summary: String(g.summary || "").trim(),
      metacritic: Number.isFinite(meta) && meta >= 0 && meta <= 100 ? meta : null,
      series_id: g.series_id ? String(g.series_id).trim() : null,
      genres: normalizeList(g.genres),
      platforms: normalizeList(g.platforms),
      status: String(g.status || "released").trim().toLowerCase(),
      contentVisibility: String(g.contentVisibility || "safe").trim().toLowerCase(),
    };
  });

  await writeFile(
    join(generatedDir, "normalized-games.json"),
    JSON.stringify(normalized, null, 2),
    "utf8",
  );

  console.log(`✔ [DATA NORMALIZE SUCCESS] Normalized ${normalized.length} games to generated/normalized-games.json\n`);
}

runDataNormalize().catch((err) => {
  console.error("[data:normalize] Fatal error:", err);
  process.exit(1);
});
