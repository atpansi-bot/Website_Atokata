#!/usr/bin/env node
/**
 * Walkthruism Last-Known-Valid Dataset Snapshot Manager
 *
 * Requirements:
 * - Save last-known-valid dataset snapshot when sources validate.
 * - When source is offline/unavailable:
 *     source unavailable -> use last validated snapshot -> mark freshness metadata
 * - Strictly NO fictional/fake data generation.
 */
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const SOURCE_FRESHNESS_WINDOW_DAYS = 30;
const SOURCE_FRESHNESS_WINDOW_MS = SOURCE_FRESHNESS_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export function classifySourceFreshness(sourceUpdatedAt, now = new Date()) {
  if (!sourceUpdatedAt) return "unavailable";
  const timestamp = Date.parse(sourceUpdatedAt);
  if (!Number.isFinite(timestamp)) return "unavailable";
  const age = now.getTime() - timestamp;
  if (age < -5 * 60 * 1000) return "unavailable";
  return age <= SOURCE_FRESHNESS_WINDOW_MS ? "live" : "stale";
}
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const snapshotsDir = join(root, "src/data/walkthruism/snapshots");
const publicSnapshotsDir = join(root, "public/walkthruism/data/snapshots");
const publicDataDir = join(root, "public/walkthruism/data");
const generatedDir = join(root, "src/data/walkthruism/generated");

const SNAPSHOT_FILE = join(snapshotsDir, "last-known-valid.json");
const PUBLIC_SNAPSHOT_FILE = join(publicSnapshotsDir, "last-known-valid.json");
const FRESHNESS_FILE = join(publicDataDir, "freshness.json");
const STATUS_FILE = join(generatedDir, "source-status.json");

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

/**
 * Save a last-known-valid snapshot.
 * Only saves if games is a valid, non-empty array with required fields.
 * Never stores fabricated data.
 */
export async function saveValidatedSnapshot({
  games,
  guides = [],
  genres = [],
  platforms = [],
  characters = [],
  source = "validated-upstream",
  stages = {},
}) {
  if (!Array.isArray(games) || games.length === 0) {
    return { ok: false, message: "Cannot snapshot empty games array" };
  }

  // Integrity check: games must have id, slug, title
  const isValid = games.every((g) => g && (g.id || g.slug) && g.title);
  if (!isValid) {
    return { ok: false, message: "Invalid game records detected; aborting snapshot save" };
  }

  const now = new Date().toISOString();
  const sourceUpdatedAt = stages.sourceUpdatedAt || stages.sourceModifiedAt || null;
  const datasetVersion = stages.datasetVersion || `snapshot-${games.length}g`;

  const metadata = {
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion,
    version: "1.0.0",
    savedAt: now,
    validatedAt: now,
    source,
    stages,
    status: "valid",
    freshness: classifySourceFreshness(sourceUpdatedAt, new Date(now)),
    freshnessWindowDays: SOURCE_FRESHNESS_WINDOW_DAYS,
    isSnapshotFallback: false,
    itemCounts: {
      games: games.length,
      guides: guides.length,
      genres: genres.length,
      platforms: platforms.length,
      characters: characters.length,
    },
  };

  const snapshotPayload = {
    metadata,
    data: {
      games,
      guides,
      genres,
      platforms,
      characters,
    },
  };

  await mkdir(snapshotsDir, { recursive: true });
  await mkdir(publicSnapshotsDir, { recursive: true });
  await mkdir(publicDataDir, { recursive: true });
  await mkdir(generatedDir, { recursive: true });

  const jsonStr = JSON.stringify(snapshotPayload, null, 2);
  await writeFile(SNAPSHOT_FILE, jsonStr, "utf8");
  await writeFile(PUBLIC_SNAPSHOT_FILE, jsonStr, "utf8");

  // Freshness metadata marker
  const freshnessMeta = {
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion,
    freshness: classifySourceFreshness(sourceUpdatedAt, new Date(now)),
    freshnessWindowDays: SOURCE_FRESHNESS_WINDOW_DAYS,
    isSnapshotFallback: false,
    sourceStatus: classifySourceFreshness(sourceUpdatedAt, new Date(now)) === "live" ? "ok" : classifySourceFreshness(sourceUpdatedAt, new Date(now)) === "stale" ? "stale" : "partial",
    primarySource: source,
    lastCheckedAt: now,
    lastValidatedAt: now,
    snapshotTimestamp: now,
    itemCounts: metadata.itemCounts,
    warning:
      classifySourceFreshness(sourceUpdatedAt, new Date(now)) === "stale"
        ? `The latest verifiable source update is ${sourceUpdatedAt}; it is older than the ${SOURCE_FRESHNESS_WINDOW_DAYS}-day freshness window.`
        : classifySourceFreshness(sourceUpdatedAt, new Date(now)) === "unavailable"
          ? "No verifiable upstream source timestamp was recorded."
          : null,
  };

  await writeFile(FRESHNESS_FILE, JSON.stringify(freshnessMeta, null, 2), "utf8");
  await writeFile(STATUS_FILE, JSON.stringify({ ...freshnessMeta, stages }, null, 2), "utf8");

  return { ok: true, metadata };
}

/**
 * Load last-known-valid snapshot when sources are offline / unavailable.
 * Falls back in order:
 * 1. src/data/walkthruism/snapshots/last-known-valid.json
 * 2. public/walkthruism/data/snapshots/last-known-valid.json
 * 3. src/data/walkthruism/source.json (valid static source seed)
 * 4. src/data/walkthruism/generated/catalog.json (if contains valid games)
 *
 * Never returns fake data. Returns null if no valid snapshot is found.
 */
export async function loadValidatedSnapshot(failureReason = "upstream source unavailable") {
  const candidates = [
    SNAPSHOT_FILE,
    PUBLIC_SNAPSHOT_FILE,
  ];

  for (const candidate of candidates) {
    if (!(await exists(candidate))) continue;
    try {
      const raw = await readFile(candidate, "utf8");
      if (!raw.trim()) continue;
      const parsed = JSON.parse(raw);
      const games = parsed.data?.games || (Array.isArray(parsed.games) ? parsed.games : null);
      if (Array.isArray(games) && games.length > 0) {
        const savedAt = parsed.metadata?.savedAt || parsed.savedAt || new Date().toISOString();
        const now = new Date().toISOString();
        const sourceUpdatedAt = parsed.metadata?.sourceUpdatedAt || parsed.sourceUpdatedAt || null;
        const datasetVersion = parsed.metadata?.datasetVersion || parsed.datasetVersion || `snapshot-${games.length}g`;
        const freshness = {
          generatedAt: now,
          sourceUpdatedAt,
          datasetVersion,
          freshness: "snapshot-fallback",
          isSnapshotFallback: true,
          sourceStatus: "unavailable",
          primarySource: "snapshot",
          lastCheckedAt: now,
          lastValidatedAt: savedAt,
          snapshotTimestamp: savedAt,
          itemCounts: {
            games: games.length,
            guides: (parsed.data?.guides || parsed.guides || []).length,
            genres: (parsed.data?.genres || parsed.genres || []).length,
            platforms: (parsed.data?.platforms || parsed.platforms || []).length,
            characters: (parsed.data?.characters || parsed.characters || []).length,
          },
          warning: `Upstream source is offline (${failureReason}). Serving last validated dataset snapshot from ${savedAt}.`,
        };

        return {
          source: "snapshot",
          data: parsed.data || parsed,
          games,
          guides: parsed.data?.guides || parsed.guides || [],
          genres: parsed.data?.genres || parsed.genres || [],
          platforms: parsed.data?.platforms || parsed.platforms || [],
          characters: parsed.data?.characters || parsed.characters || [],
          metadata: parsed.metadata || {},
          freshness,
        };
      }
    } catch {
      // Continue to next candidate
    }
  }

  // Check fallback seed from source.json
  const sourceJsonPath = join(root, "src/data/walkthruism/source.json");
  if (await exists(sourceJsonPath)) {
    try {
      const raw = await readFile(sourceJsonPath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.games) && parsed.games.length > 0) {
        const now = new Date().toISOString();
        const freshness = {
          generatedAt: now,
          sourceUpdatedAt: null,
          datasetVersion: `snapshot-seed-${parsed.games.length}g`,
          freshness: "snapshot-fallback",
          isSnapshotFallback: true,
          sourceStatus: "unavailable",
          primarySource: "snapshot-seed",
          lastCheckedAt: now,
          lastValidatedAt: now,
          snapshotTimestamp: now,
          itemCounts: {
            games: parsed.games.length,
            guides: (parsed.guides || []).length,
            genres: (parsed.genres || []).length,
            platforms: (parsed.platforms || []).length,
          },
          warning: `Upstream source is offline (${failureReason}). Serving last validated dataset snapshot seed.`,
        };

        return {
          source: "snapshot-seed",
          data: parsed,
          games: parsed.games,
          guides: parsed.guides || [],
          genres: parsed.genres || [],
          platforms: parsed.platforms || [],
          characters: [],
          metadata: { generatedAt: now, sourceUpdatedAt: null, datasetVersion: `snapshot-seed-${parsed.games.length}g`, savedAt: now, source: "source-seed" },
          freshness,
        };
      }
    } catch {
      // Continue
    }
  }

  // Check generated catalog.json
  const catalogPath = join(generatedDir, "catalog.json");
  if (await exists(catalogPath)) {
    try {
      const raw = await readFile(catalogPath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.games) && parsed.games.length > 0) {
        const now = new Date().toISOString();
        const savedAt = parsed.stats?.generatedAt || now;
        const sourceUpdatedAt = parsed.stats?.sourceUpdatedAt || parsed.meta?.sourceUpdatedAt || null;
        const datasetVersion = parsed.stats?.datasetVersion || parsed.meta?.datasetVersion || `snapshot-catalog-${parsed.games.length}g`;
        const freshness = {
          generatedAt: now,
          sourceUpdatedAt,
          datasetVersion,
          freshness: "snapshot-fallback",
          isSnapshotFallback: true,
          sourceStatus: "unavailable",
          primarySource: "snapshot-catalog",
          lastCheckedAt: now,
          lastValidatedAt: savedAt,
          snapshotTimestamp: savedAt,
          itemCounts: {
            games: parsed.games.length,
            guides: (parsed.guides || []).length,
            genres: (parsed.genres || []).length,
            platforms: (parsed.platforms || []).length,
          },
          warning: `Upstream source is offline (${failureReason}). Serving last validated catalog snapshot.`,
        };

        return {
          source: "snapshot-catalog",
          data: parsed,
          games: parsed.games,
          guides: parsed.guides || [],
          genres: parsed.genres || [],
          platforms: parsed.platforms || [],
          characters: [],
          metadata: { generatedAt: now, sourceUpdatedAt, datasetVersion, savedAt, source: "catalog" },
          freshness,
        };
      }
    } catch {
      // Failed to parse catalog
    }
  }

  return null;
}

/**
 * Write freshness metadata to disk.
 */
export async function writeFreshnessMetadata(freshness) {
  const now = new Date().toISOString();
  const sourceUpdatedAt = freshness.sourceUpdatedAt ?? null;
  const derivedFreshness = freshness.isSnapshotFallback
    ? "snapshot-fallback"
    : classifySourceFreshness(sourceUpdatedAt, new Date(now));
  const payload = {
    ...freshness,
    generatedAt: freshness.generatedAt || now,
    // Null means no verifiable upstream source timestamp exists.
    sourceUpdatedAt,
    freshness: derivedFreshness,
    sourceStatus: freshness.isSnapshotFallback
      ? "unavailable"
      : derivedFreshness === "live"
        ? "ok"
        : derivedFreshness === "stale"
          ? "stale"
          : "partial",
    datasetVersion: freshness.datasetVersion || (freshness.itemCounts?.games ? `snapshot-${freshness.itemCounts.games}g` : "snapshot-unknown"),
    freshnessWindowDays: freshness.freshnessWindowDays ?? SOURCE_FRESHNESS_WINDOW_DAYS,
  };
  await mkdir(publicDataDir, { recursive: true });
  await mkdir(generatedDir, { recursive: true });
  await writeFile(FRESHNESS_FILE, JSON.stringify(payload, null, 2), "utf8");
  await writeFile(STATUS_FILE, JSON.stringify(payload, null, 2), "utf8");
}
