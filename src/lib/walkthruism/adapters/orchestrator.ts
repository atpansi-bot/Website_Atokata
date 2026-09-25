import { join } from "node:path";
import type { AdapterResult, FreshnessMetadata, GameRecord, SourceKind, SourceStatus } from "./types.ts";
import { GitHubContentAdapter } from "./github-content-adapter.ts";
import { GoogleSheetsAdapter } from "./google-sheets-adapter.ts";
import { JsonAdapter } from "./json-adapter.ts";
import { MarkdownAdapter } from "./markdown-adapter.ts";
import { ExternalApiAdapter } from "./external-api-adapter.ts";
import { readFile, writeFile, mkdir, access } from "node:fs/promises";

export interface OrchestratorReport {
  primary: AdapterResult<GameRecord>;
  enrichment?: AdapterResult<GameRecord>;
  markdown?: AdapterResult<{ slug: string; title: string; summary: string; body: string; path: string }>;
  /** Final games used for pipeline — never fabricated */
  games: GameRecord[];
  /** Explicit list of failures for logs/UI status */
  notices: string[];
  /** Freshness and snapshot fallback metadata */
  freshness: FreshnessMetadata;
}

interface LoadedSnapshot {
  games: GameRecord[];
  savedAt: string;
  source: string;
}

async function loadSnapshot(candidatePaths: string[]): Promise<LoadedSnapshot | null> {
  for (const p of candidatePaths) {
    try {
      await access(p);
      const raw = await readFile(p, "utf8");
      if (!raw.trim()) continue;
      const parsed = JSON.parse(raw) as unknown;
      const maybeData = (parsed as { data?: { games?: GameRecord[] } }).data;
      const rows = Array.isArray(parsed)
        ? (parsed as GameRecord[])
        : maybeData?.games || (parsed as { games?: GameRecord[] }).games;

      if (Array.isArray(rows) && rows.length && rows.every((r) => r && (r.id || r.slug) && r.title)) {
        const meta = (parsed as { metadata?: { savedAt?: string; source?: string } }).metadata;
        const stats = (parsed as { stats?: { generatedAt?: string } }).stats;
        return {
          games: rows as GameRecord[],
          savedAt: meta?.savedAt || stats?.generatedAt || new Date().toISOString(),
          source: meta?.source || "snapshot",
        };
      }
    } catch {
      // Continue to next candidate
    }
  }
  return null;
}

export async function saveLastValidSnapshot(
  root: string,
  games: GameRecord[],
  source: SourceKind | string,
): Promise<void> {
  if (!Array.isArray(games) || games.length === 0) return;
  const snapshotsDir = join(root, "src/data/walkthruism/snapshots");
  const publicSnapshotsDir = join(root, "public/walkthruism/data/snapshots");
  const now = new Date().toISOString();
  const payload = {
    metadata: {
      generatedAt: now,
      sourceUpdatedAt: now,
      datasetVersion: `jamstack-${games.length}g`,
      version: "1.0.0",
      savedAt: now,
      validatedAt: now,
      source,
      status: "valid",
      freshness: "live",
      isSnapshotFallback: false,
      itemCounts: {
        games: games.length,
      },
    },
    data: {
      games,
    },
  };
  try {
    await mkdir(snapshotsDir, { recursive: true });
    await mkdir(publicSnapshotsDir, { recursive: true });
    const str = JSON.stringify(payload, null, 2);
    await writeFile(join(snapshotsDir, "last-known-valid.json"), str, "utf8");
    await writeFile(join(publicSnapshotsDir, "last-known-valid.json"), str, "utf8");
  } catch {
    // Non-fatal if filesystem write fails in restricted environment
  }
}

/**
 * Resolve data sources with priority:
 * 1. Google Sheets (if env URL set)
 * 2. GitHub content dir / JsonAdapter
 * 3. Last-known-valid snapshot (snapshots/last-known-valid.json or catalog.json)
 *
 * External API only merges enrichment; never sole source.
 * When primary sources are offline:
 *   source unavailable -> use last validated snapshot -> mark freshness metadata
 * Failures are recorded in notices — not hidden, never replaced with fake rows.
 */
export async function resolveGameSources(root: string): Promise<OrchestratorReport> {
  const notices: string[] = [];
  const sourceDir = join(root, "src/data/walkthruism/source");
  const snapshotCandidates = [
    join(root, "src/data/walkthruism/snapshots/last-known-valid.json"),
    join(root, "public/walkthruism/data/snapshots/last-known-valid.json"),
    join(root, "src/data/walkthruism/source.json"),
    join(root, "src/data/walkthruism/generated/catalog.json"),
  ];
  const snapshotGames = join(root, "src/data/walkthruism/source/games.json");

  const sheets = new GoogleSheetsAdapter({
    csvUrl: process.env.SHEETS_GAMES_CSV_URL,
    jsonUrl: process.env.SHEETS_GAMES_JSON_URL,
  });
  const github = new GitHubContentAdapter(sourceDir);
  const json = new JsonAdapter(snapshotGames);

  let isSnapshotFallback = false;
  let snapshotTimestamp: string | null = null;
  let snapshotWarning: string | null = null;

  let primary: AdapterResult<GameRecord> = await sheets.load();
  if (primary.status !== "ok") {
    notices.push(primary.message);
    primary = await github.load();
  }
  if (primary.status !== "ok") {
    notices.push(primary.message);
    primary = await json.load();
  }
  if (primary.status !== "ok") {
    notices.push(primary.message);
    const snap = await loadSnapshot(snapshotCandidates);
    if (snap?.games?.length) {
      isSnapshotFallback = true;
      snapshotTimestamp = snap.savedAt;
      snapshotWarning = `Primary source is offline. Serving last validated dataset snapshot from ${snap.savedAt}.`;
      primary = {
        status: "ok",
        source: "snapshot",
        data: snap.games,
        message: `snapshot fallback: ${snap.games.length} games from last validated snapshot (${snap.savedAt})`,
        fetchedAt: new Date().toISOString(),
        origin: "last-known-valid snapshot",
      };
      notices.push(snapshotWarning);
    } else {
      primary = {
        status: "unavailable",
        source: "snapshot",
        data: [],
        message: "All sources unavailable and no valid snapshot exists; never generating fake data",
        fetchedAt: new Date().toISOString(),
        origin: "none",
      };
      notices.push(primary.message);
    }
  }

  // If live data loaded cleanly, keep last-known-valid snapshot up-to-date
  if (!isSnapshotFallback && primary.status === "ok" && primary.data.length > 0) {
    await saveLastValidSnapshot(root, primary.data, primary.source);
  }

  // External enrichment — optional, non-blocking
  const external = new ExternalApiAdapter({
    url: process.env.ENRICH_PUBLIC_API_URL,
  });
  const enrichment = await external.load();
  if (enrichment.status !== "ok") {
    notices.push(`enrichment: ${enrichment.message}`);
  } else if (enrichment.data.length && primary.data.length) {
    // Merge by slug only when both sides real — do not invent
    const map = new Map(primary.data.map((g) => [g.slug, g]));
    for (const row of enrichment.data) {
      if (map.has(row.slug)) {
        const cur = map.get(row.slug)!;
        map.set(row.slug, {
          ...cur,
          // only fill empty fields from enrichment
          metacritic: cur.metacritic ?? row.metacritic,
          summary: cur.summary || row.summary,
        });
      }
    }
    primary = {
      ...primary,
      data: [...map.values()],
      message: `${primary.message}; enrichment merged ${enrichment.data.length} rows`,
    };
  }

  const md = new MarkdownAdapter(join(root, "walkthruism/content/guides"));
  const markdown = await md.load();
  if (markdown.status !== "ok" && markdown.status !== "unavailable") {
    notices.push(markdown.message);
  } else if (markdown.status === "unavailable") {
    notices.push(markdown.message);
  }

  const now = new Date().toISOString();
  const sourceUpdatedAt = isSnapshotFallback ? (snapshotTimestamp || now) : now;
  const datasetVersion = `jamstack-${primary.data.length}g`;

  const freshness: FreshnessMetadata = {
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion,
    freshness: isSnapshotFallback
      ? "snapshot-fallback"
      : primary.status === "ok"
        ? "live"
        : "unavailable",
    isSnapshotFallback,
    sourceStatus: isSnapshotFallback ? "unavailable" : primary.status,
    primarySource: primary.source,
    lastCheckedAt: now,
    lastValidatedAt: isSnapshotFallback ? snapshotTimestamp : now,
    snapshotTimestamp,
    warning: snapshotWarning,
    itemCounts: {
      games: primary.data.length,
    },
  };

  return {
    primary,
    enrichment,
    markdown,
    games: primary.data,
    notices,
    freshness,
  };
}

export type { SourceStatus };
