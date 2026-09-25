import type { DataSourceAdapter, GameRecord, AdapterResult } from "./types.ts";
import { AdapterUnavailableError, AdapterValidationError } from "./types.ts";
import { runAdapterLoad } from "./base.ts";
import { normalizeGameRow, validateGameRows } from "./normalize.ts";

/**
 * Optional public API enrichment. MUST NOT be the only source for the site.
 * On failure: return unavailable — caller uses snapshot; never invent rows.
 */
export class ExternalApiAdapter implements DataSourceAdapter<GameRecord> {
  readonly kind = "external-api" as const;
  origin: string;
  private readonly opts: {
    url?: string;
    mapResponse?: (json: unknown) => Record<string, unknown>[];
    timeoutMs?: number;
  };

  constructor(
    opts: {
      url?: string;
      /** Map remote JSON → game-like rows */
      mapResponse?: (json: unknown) => Record<string, unknown>[];
      timeoutMs?: number;
    },
  ) {
    this.opts = opts;
    this.origin = opts.url ? "external-api" : "external-api:none";
  }

  async fetch(): Promise<GameRecord[]> {
    const url = this.opts.url || process.env.ENRICH_PUBLIC_API_URL;
    if (!url) {
      throw new AdapterUnavailableError(
        "ExternalApiAdapter: no URL (optional enrichment disabled)",
        "external-api",
      );
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), this.opts.timeoutMs ?? 8000);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) {
        throw new AdapterUnavailableError(`External API HTTP ${res.status}`, "external-api");
      }
      const json = (await res.json()) as unknown;
      const rows = this.opts.mapResponse
        ? this.opts.mapResponse(json)
        : Array.isArray(json)
          ? (json as Record<string, unknown>[])
          : Array.isArray((json as { games?: unknown }).games)
            ? ((json as { games: Record<string, unknown>[] }).games)
            : null;
      if (!rows) {
        throw new AdapterUnavailableError("External API: unrecognised payload", "external-api");
      }
      return rows as unknown as GameRecord[];
    } catch (e) {
      if (e instanceof AdapterUnavailableError) throw e;
      const msg = e instanceof Error ? e.message : String(e);
      throw new AdapterUnavailableError(`External API failed: ${msg}`, "external-api");
    } finally {
      clearTimeout(t);
    }
  }

  async validate(data: GameRecord[]): Promise<void> {
    const issues = validateGameRows(data);
    // Enrichment may be partial — only fail on hard duplicates if any rows present
    if (data.length && issues.length) {
      throw new AdapterValidationError("ExternalApiAdapter", issues);
    }
  }

  async normalize(data: GameRecord[]): Promise<GameRecord[]> {
    return data.map((row) => normalizeGameRow(row as unknown as Record<string, unknown>));
  }

  load(): Promise<AdapterResult<GameRecord>> {
    return runAdapterLoad(this, { allowEmpty: true });
  }
}
