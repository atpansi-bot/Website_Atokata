import type { DataSourceAdapter, GameRecord } from "./types.ts";
import { AdapterUnavailableError, AdapterValidationError } from "./types.ts";
import { runAdapterLoad } from "./base.ts";
import { normalizeGameRow, validateGameRows } from "./normalize.ts";

/**
 * Google Sheets via published CSV or Apps Script JSON URL.
 * Credentials NEVER embedded — only URLs from process.env at build/CI.
 * Browser must not construct this adapter.
 */
export class GoogleSheetsAdapter implements DataSourceAdapter<GameRecord> {
  readonly kind = "google-sheets" as const;
  origin: string;
  private readonly opts: {
    csvUrl?: string;
    jsonUrl?: string;
  };

  constructor(
    opts: {
      csvUrl?: string;
      jsonUrl?: string;
    },
  ) {
    this.opts = opts;
    this.origin = opts.jsonUrl ? "sheets:json" : opts.csvUrl ? "sheets:csv" : "sheets:none";
  }

  private parseCsv(text: string): Record<string, string>[] {
    const lines = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
    if (!lines.length) return [];
    const split = (line: string) => {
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
    const headers = split(lines[0]);
    return lines.slice(1).filter(Boolean).map((line) => {
      const cols = split(line);
      const row: Record<string, string> = {};
      headers.forEach((h, i) => {
        row[h] = cols[i] ?? "";
      });
      return row;
    });
  }

  async fetch(): Promise<GameRecord[]> {
    const { csvUrl, jsonUrl } = this.opts;
    if (!csvUrl && !jsonUrl) {
      throw new AdapterUnavailableError(
        "GoogleSheetsAdapter: no SHEETS_GAMES_CSV_URL or SHEETS_GAMES_JSON_URL",
        "google-sheets",
      );
    }
    if (jsonUrl) {
      const res = await fetch(jsonUrl);
      if (!res.ok) {
        throw new AdapterUnavailableError(`Sheets JSON HTTP ${res.status}`, "google-sheets");
      }
      const data = (await res.json()) as unknown;
      const rows = Array.isArray(data) ? data : (data as { games?: unknown[] }).games;
      if (!Array.isArray(rows)) {
        throw new AdapterUnavailableError("Sheets JSON must be array or { games }", "google-sheets");
      }
      return rows as GameRecord[];
    }
    const res = await fetch(csvUrl!);
    if (!res.ok) {
      throw new AdapterUnavailableError(`Sheets CSV HTTP ${res.status}`, "google-sheets");
    }
    return this.parseCsv(await res.text()) as unknown as GameRecord[];
  }

  async validate(data: GameRecord[]): Promise<void> {
    const issues = validateGameRows(data);
    if (issues.length) throw new AdapterValidationError("GoogleSheetsAdapter", issues);
  }

  async normalize(data: GameRecord[]): Promise<GameRecord[]> {
    return data.map((row) => normalizeGameRow(row as unknown as Record<string, unknown>));
  }

  load() {
    return runAdapterLoad(this);
  }
}
