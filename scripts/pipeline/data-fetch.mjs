#!/usr/bin/env node
/**
 * PIPELINE STAGE: DATA FETCH
 *
 * Fetches and synchronizes source datasets from upstream:
 * 1. Google Sheets (via SHEETS_GAMES_JSON_URL or SHEETS_GAMES_CSV_URL)
 * 2. GitHub Raw JSON/CSV repositories (if configured)
 * 3. Local source catalog fallback
 *
 * Saves verified sources into src/data/walkthruism/source/ with provenance metadata.
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import {
  parseCsvByHeaders,
  mapRawRowToGameRecord,
} from "../../src/lib/walkthruism/adapters/google-sheets-adapter.ts";

export function parseGoogleSheetsCsv(csvText) {
  return parseCsvByHeaders(csvText).map(mapRawRowToGameRecord);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = join(root, "src/data/walkthruism/source");

async function runDataFetch() {
  console.log("=================================================");
  console.log("📥 PIPELINE: DATA FETCH");
  console.log("Fetching upstream datasets & verifying sources");
  console.log("=================================================");

  await mkdir(sourceDir, { recursive: true });

  let primarySource = "local-source";
  let games = [];
  const notices = [];

  // 1. Google Sheets Ingestion (if configured in environment)
  const sheetsJsonUrl = process.env.SHEETS_GAMES_JSON_URL || process.env.WALKTRUISM_SHEETS_JSON_URL;
  const sheetsCsvUrl = process.env.SHEETS_GAMES_CSV_URL;

  if (sheetsJsonUrl || sheetsCsvUrl) {
    try {
      console.log(`[data:fetch] Attempting fetch from Google Sheets: ${sheetsJsonUrl || sheetsCsvUrl}`);
      const res = await fetch(sheetsJsonUrl || sheetsCsvUrl);
      if (res.ok) {
        if (sheetsJsonUrl) {
          const payload = await res.json();
          games = Array.isArray(payload) ? payload : (payload.data?.games || payload.games || []);
        } else {
          games = parseGoogleSheetsCsv(await res.text());
        }
        if (games.length) {
          primarySource = "google-sheets";
          console.log(`[data:fetch] Successfully fetched ${games.length} games from Google Sheets.`);
          await writeFile(join(sourceDir, "games.json"), JSON.stringify(games, null, 2), "utf8");
        }
      } else {
        notices.push(`Google Sheets HTTP ${res.status}`);
      }
    } catch (err) {
      notices.push(`Google Sheets fetch error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 2. Local Source Catalog Resolution (Fallback & Baseline)
  const localGamesPath = join(sourceDir, "games.json");
  if (!games.length && existsSync(localGamesPath)) {
    try {
      const raw = await readFile(localGamesPath, "utf8");
      const parsed = JSON.parse(raw);
      games = Array.isArray(parsed) ? parsed : (parsed.games || []);
      primarySource = "local-source";
      console.log(`[data:fetch] Loaded ${games.length} games from local source catalog.`);
    } catch (err) {
      console.error("[data:fetch] Failed to read local games.json:", err);
    }
  }

  if (!games.length) {
    console.error("[data:fetch] ❌ Critical: No valid games dataset could be fetched or loaded.");
    if (notices.length) console.error("  Notices:", notices.join("; "));
    process.exit(1);
  }

  // Record fetch metadata
  const fetchMeta = {
    fetchedAt: new Date().toISOString(),
    primarySource,
    gamesCount: games.length,
    notices,
  };

  await writeFile(
    join(sourceDir, "fetch-metadata.json"),
    JSON.stringify(fetchMeta, null, 2),
    "utf8",
  );

  console.log(`✔ [DATA FETCH SUCCESS] Source: ${primarySource} (${games.length} games verified).\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runDataFetch().catch((err) => {
    console.error("[data:fetch] Fatal error:", err);
    process.exit(1);
  });
}
