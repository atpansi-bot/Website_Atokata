import { join } from "node:path";
import type { AdapterResult, GameRecord, SourceStatus } from "./types";
import { GitHubContentAdapter } from "./github-content-adapter";
import { GoogleSheetsAdapter } from "./google-sheets-adapter";
import { JsonAdapter } from "./json-adapter";
import { MarkdownAdapter } from "./markdown-adapter";
import { ExternalApiAdapter } from "./external-api-adapter";
import { readFile, access } from "node:fs/promises";

export interface OrchestratorReport {
  primary: AdapterResult<GameRecord>;
  enrichment?: AdapterResult<GameRecord>;
  markdown?: AdapterResult<{ slug: string; title: string; summary: string; body: string; path: string }>;
  /** Final games used for pipeline — never fabricated */
  games: GameRecord[];
  /** Explicit list of failures for logs/UI status */
  notices: string[];
}

async function loadSnapshot(path: string): Promise<GameRecord[] | null> {
  try {
    await access(path);
    const parsed = JSON.parse(await readFile(path, "utf8")) as unknown;
    const rows = Array.isArray(parsed)
      ? parsed
      : (parsed as { games?: GameRecord[] }).games;
    return Array.isArray(rows) && rows.length ? (rows as GameRecord[]) : null;
  } catch {
    return null;
  }
}

/**
 * Resolve data sources with priority:
 * 1. Google Sheets (if env URL set)
 * 2. GitHub content dir / JsonAdapter
 * 3. Generated snapshot (catalog / previous emit)
 *
 * External API only merges enrichment; never sole source.
 * Failures are recorded in notices — not hidden, not replaced with fake rows.
 */
export async function resolveGameSources(root: string): Promise<OrchestratorReport> {
  const notices: string[] = [];
  const sourceDir = join(root, "src/data/walkthruism/source");
  const snapshotCatalog = join(root, "src/data/walkthruism/generated/catalog.json");
  const snapshotGames = join(root, "src/data/walkthruism/source/games.json");

  const sheets = new GoogleSheetsAdapter({
    csvUrl: process.env.SHEETS_GAMES_CSV_URL,
    jsonUrl: process.env.SHEETS_GAMES_JSON_URL,
  });
  const github = new GitHubContentAdapter(sourceDir);
  const json = new JsonAdapter(snapshotGames);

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
    const snap = await loadSnapshot(snapshotCatalog);
    if (snap?.length) {
      primary = {
        status: "ok",
        source: "snapshot",
        data: snap,
        message: `snapshot fallback: ${snap.length} games from catalog.json`,
        fetchedAt: new Date().toISOString(),
        origin: snapshotCatalog,
      };
      notices.push("Using valid generated snapshot after upstream failure");
    } else {
      primary = {
        status: "unavailable",
        source: "snapshot",
        data: [],
        message: "All sources unavailable; no valid snapshot",
        fetchedAt: new Date().toISOString(),
        origin: "none",
      };
      notices.push(primary.message);
    }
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

  return {
    primary,
    enrichment,
    markdown,
    games: primary.data,
    notices,
  };
}

export type { SourceStatus };
