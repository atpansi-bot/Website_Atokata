import type { DataSourceAdapter, GameRecord, AdapterResult } from "./types.ts";
import { AdapterUnavailableError, AdapterValidationError } from "./types.ts";
import { runAdapterLoad } from "./base.ts";
import { normalizeGameRow, validateGameRows } from "./normalize.ts";

/**
 * Supported 22 Google Sheets tabs in Walkthruism data-entry layer.
 */
export const SUPPORTED_SHEET_TABS = [
  "games",
  "publishers",
  "developers",
  "studios",
  "engines",
  "platforms",
  "genres",
  "tags",
  "characters",
  "character_abilities",
  "weapons",
  "items",
  "monsters",
  "bosses",
  "boss_phases",
  "stages",
  "guides",
  "reruns",
  "versions",
  "currency_income",
  "tier_list",
  "sources",
] as const;

export type SupportedSheetTab = (typeof SUPPORTED_SHEET_TABS)[number];

export type GoogleSheetsMultiTabData = {
  games?: GameRecord[];
  publishers?: Record<string, unknown>[];
  developers?: Record<string, unknown>[];
  studios?: Record<string, unknown>[];
  engines?: Record<string, unknown>[];
  platforms?: Record<string, unknown>[];
  genres?: Record<string, unknown>[];
  tags?: Record<string, unknown>[];
  characters?: Record<string, unknown>[];
  character_abilities?: Record<string, unknown>[];
  weapons?: Record<string, unknown>[];
  items?: Record<string, unknown>[];
  monsters?: Record<string, unknown>[];
  bosses?: Record<string, unknown>[];
  boss_phases?: Record<string, unknown>[];
  stages?: Record<string, unknown>[];
  guides?: Record<string, unknown>[];
  reruns?: Record<string, unknown>[];
  versions?: Record<string, unknown>[];
  currency_income?: Record<string, unknown>[];
  tier_list?: Record<string, unknown>[];
  sources?: Record<string, unknown>[];
};

/**
 * Normalizes header names for flexible, position-independent mapping.
 * Strips whitespace, accents, and converts to snake_case.
 */
export function normalizeHeaderKey(header: string): string {
  if (!header) return "";
  return String(header)
    .trim()
    .toLowerCase()
    .replace(/[\s\-\/\.]+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

/**
 * Normalizes tab names to canonical tab keys.
 */
export function normalizeTabKey(tabName: string): string {
  const norm = normalizeHeaderKey(tabName);
  if (norm === "tier_list" || norm === "tierlist") return "tier_list";
  if (norm === "currency_income" || norm === "currency") return "currency_income";
  if (norm === "character_abilities" || norm === "abilities") return "character_abilities";
  if (norm === "boss_phases" || norm === "phases") return "boss_phases";
  return norm;
}

/**
 * Normalizes all keys of an object to standard header keys.
 */
export function normalizeRowHeaders(row: Record<string, unknown>): Record<string, unknown> {
  if (!row || typeof row !== "object") return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    out[normalizeHeaderKey(k)] = v;
  }
  return out;
}

/**
 * Helper to extract value from a row using multiple alias keys.
 * Searches header-mapped keys regardless of where they appeared in the sheet.
 */
export function getFieldValue(row: Record<string, unknown>, aliases: string[]): unknown {
  for (const alias of aliases) {
    const key = normalizeHeaderKey(alias);
    if (row[key] !== undefined && row[key] !== null && row[key] !== "") {
      return row[key];
    }
  }
  return undefined;
}

/**
 * Splits comma/semicolon/newline-delimited text into a clean array of strings.
 */
export function parseListField(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).map((s) => s.trim()).filter(Boolean);
  if (typeof value === "string") {
    return value
      .split(/[,;\n\r|]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Maps raw header-mapped rows to canonical GameRecord objects.
 * Works strictly by header names, never by column position.
 */
export function mapRawRowToGameRecord(rawRow: Record<string, unknown>): GameRecord {
  const row = normalizeRowHeaders(rawRow);
  const id = String(getFieldValue(row, ["id", "game_id", "slug", "identifier"]) || "").trim();
  const slug = String(getFieldValue(row, ["slug", "game_slug", "url_slug", "id"]) || "").trim();
  const title = String(getFieldValue(row, ["title", "name", "game_title", "judul"]) || "").trim();
  const yearRaw = getFieldValue(row, ["release_year", "year", "tahun", "released_year"]);
  const developer = String(getFieldValue(row, ["developer", "dev", "pengembang"]) || "").trim();
  const publisher = String(getFieldValue(row, ["publisher", "pub", "penerbit"]) || "").trim();
  const summary = String(getFieldValue(row, ["summary", "description", "deskripsi", "ringkasan"]) || "").trim();
  const metaRaw = getFieldValue(row, ["metacritic", "score", "meta_score", "rating"]);
  const seriesId = getFieldValue(row, ["series_id", "series", "franchise"]);

  const genresRaw = getFieldValue(row, ["genres", "genre", "kategori"]);
  const platformsRaw = getFieldValue(row, ["platforms", "platform", "systems"]);
  const statusRaw = getFieldValue(row, ["status", "state", "release_status"]);
  const contentVisibilityRaw = getFieldValue(row, ["content_visibility", "contentvisibility", "visibility"]);

  const metacritic =
    metaRaw !== undefined && metaRaw !== null && metaRaw !== "" && Number.isFinite(Number(metaRaw))
      ? Number(metaRaw)
      : null;

  return {
    id: id || slug,
    slug: slug || id,
    title: title || slug || id,
    release_year: Number(yearRaw) || 2020,
    developer,
    publisher,
    summary,
    metacritic,
    series_id: seriesId ? String(seriesId).trim() : null,
    genres: parseListField(genresRaw),
    platforms: parseListField(platformsRaw),
    status: (typeof statusRaw === "string" ? statusRaw.trim().toLowerCase() : "released") as GameRecord["status"],
    contentVisibility: (typeof contentVisibilityRaw === "string"
      ? contentVisibilityRaw.trim().toLowerCase()
      : "safe") as GameRecord["contentVisibility"],
  };
}

/**
 * Parses 2D matrix (header row + data rows) into an array of objects
 * keyed by normalized header names. Completely position-independent.
 */
export function parseSheetGrid(headers: string[], rows: (string | number | boolean | null)[][]): Record<string, unknown>[] {
  const normHeaders = headers.map(normalizeHeaderKey);
  const out: Record<string, unknown>[] = [];

  for (const rawRow of rows) {
    if (!rawRow || !rawRow.length) continue;
    let hasContent = false;
    const rowObj: Record<string, unknown> = {};

    for (let c = 0; c < normHeaders.length; c++) {
      const key = normHeaders[c];
      if (!key) continue;
      const val = rawRow[c];
      if (val !== undefined && val !== null && val !== "") {
        hasContent = true;
        rowObj[key] = typeof val === "string" ? val.trim() : val;
      } else {
        rowObj[key] = "";
      }
    }

    if (hasContent) {
      out.push(rowObj);
    }
  }

  return out;
}

/**
 * Parses raw CSV text into an array of objects keyed by header names.
 */
export function parseCsvByHeaders(text: string): Record<string, unknown>[] {
  const lines = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  if (!lines.length) return [];

  const splitLine = (line: string): string[] => {
    const cols: string[] = [];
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

  const rawHeaders = splitLine(lines[0]);
  const normHeaders = rawHeaders.map(normalizeHeaderKey);

  const out: Record<string, unknown>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const cols = splitLine(line);
    const rowObj: Record<string, unknown> = {};
    let hasContent = false;

    normHeaders.forEach((h, colIndex) => {
      if (!h) return;
      const val = cols[colIndex] ?? "";
      if (val !== "") {
        hasContent = true;
        rowObj[h] = val;
      } else {
        rowObj[h] = "";
      }
    });

    if (hasContent) {
      out.push(rowObj);
    }
  }

  return out;
}

/**
 * Google Sheets Data-Entry Layer Adapter
 *
 * Credentials NEVER embedded — only URLs from process.env at build/CI/webhook.
 * Browser must not construct this adapter.
 */
export class GoogleSheetsAdapter implements DataSourceAdapter<GameRecord> {
  readonly kind = "google-sheets" as const;
  origin: string;
  private readonly opts: {
    csvUrl?: string;
    jsonUrl?: string;
    multiTabData?: GoogleSheetsMultiTabData;
  };

  constructor(opts: {
    csvUrl?: string;
    jsonUrl?: string;
    multiTabData?: GoogleSheetsMultiTabData;
  }) {
    this.opts = opts;
    this.origin = opts.multiTabData
      ? "sheets:webhook_payload"
      : opts.jsonUrl
        ? "sheets:json"
        : opts.csvUrl
          ? "sheets:csv"
          : "sheets:none";
  }

  /**
   * Fetches and maps game rows using header-name-based mapping.
   */
  async fetch(): Promise<GameRecord[]> {
    const { csvUrl, jsonUrl, multiTabData } = this.opts;

    // 1. Direct multi-tab in-memory data (from Webhook payload)
    if (multiTabData && Array.isArray(multiTabData.games)) {
      return multiTabData.games;
    }

    if (!csvUrl && !jsonUrl) {
      throw new AdapterUnavailableError(
        "GoogleSheetsAdapter: no SHEETS_GAMES_CSV_URL or SHEETS_GAMES_JSON_URL",
        "google-sheets",
      );
    }

    // 2. Fetch JSON endpoint (Google Apps Script web app or cloud proxy)
    if (jsonUrl) {
      const res = await fetch(jsonUrl);
      if (!res.ok) {
        throw new AdapterUnavailableError(`Sheets JSON HTTP ${res.status}`, "google-sheets");
      }
      const data = (await res.json()) as unknown;
      let rawRows: Record<string, unknown>[] = [];

      if (Array.isArray(data)) {
        rawRows = data as Record<string, unknown>[];
      } else if (data && typeof data === "object") {
        const obj = data as { games?: unknown[]; data?: { games?: unknown[] } };
        const gList = obj.data?.games || obj.games;
        if (Array.isArray(gList)) {
          rawRows = gList as Record<string, unknown>[];
        }
      }

      if (!rawRows.length) {
        throw new AdapterUnavailableError("Sheets JSON must contain array of game rows", "google-sheets");
      }

      return rawRows.map(mapRawRowToGameRecord);
    }

    // 3. Fetch published CSV endpoint
    const res = await fetch(csvUrl!);
    if (!res.ok) {
      throw new AdapterUnavailableError(`Sheets CSV HTTP ${res.status}`, "google-sheets");
    }
    const rawRows = parseCsvByHeaders(await res.text());
    return rawRows.map(mapRawRowToGameRecord);
  }

  /**
   * Fetches all 22 supported entity tabs from Google Sheets payload.
   */
  async fetchMultiTab(): Promise<GoogleSheetsMultiTabData> {
    if (this.opts.multiTabData) {
      return this.opts.multiTabData;
    }

    if (!this.opts.jsonUrl) {
      const games = await this.fetch();
      return { games };
    }

    const res = await fetch(this.opts.jsonUrl);
    if (!res.ok) {
      throw new AdapterUnavailableError(`Sheets Multi-tab JSON HTTP ${res.status}`, "google-sheets");
    }
    const body = (await res.json()) as { data?: Record<string, unknown[]>; [key: string]: unknown };
    const rawTabs = (body.data || body) as Record<string, Record<string, unknown>[]>;

    const out: GoogleSheetsMultiTabData = {};
    for (const [key, rows] of Object.entries(rawTabs)) {
      if (!Array.isArray(rows)) continue;
      const canonicalTab = normalizeTabKey(key) as keyof GoogleSheetsMultiTabData;
      if (canonicalTab === "games") {
        out.games = rows.map(mapRawRowToGameRecord);
      } else {
        out[canonicalTab] = rows;
      }
    }

    return out;
  }

  async validate(data: GameRecord[]): Promise<void> {
    const issues = validateGameRows(data);
    if (issues.length) throw new AdapterValidationError("GoogleSheetsAdapter", issues);
  }

  async normalize(data: GameRecord[]): Promise<GameRecord[]> {
    return data.map((row) => normalizeGameRow(row as unknown as Record<string, unknown>));
  }

  load(): Promise<AdapterResult<GameRecord>> {
    return runAdapterLoad(this);
  }
}
