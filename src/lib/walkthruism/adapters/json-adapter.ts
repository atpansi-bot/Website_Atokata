import { readFile } from "node:fs/promises";
import type { DataSourceAdapter, GameRecord } from "./types";
import { AdapterUnavailableError, AdapterValidationError } from "./types";
import { runAdapterLoad } from "./base";
import { listField, normalizeGameRow, validateGameRows } from "./normalize";

/**
 * Reads committed JSON from the repo (primary production source).
 */
export class JsonAdapter implements DataSourceAdapter<GameRecord> {
  readonly kind = "json" as const;
  origin: string;

  constructor(private readonly filePath: string) {
    this.origin = filePath;
  }

  async fetch(): Promise<GameRecord[]> {
    let text: string;
    try {
      text = await readFile(this.filePath, "utf8");
    } catch {
      throw new AdapterUnavailableError(`JSON not found: ${this.filePath}`, "json");
    }
    const parsed = JSON.parse(text) as unknown;
    const rows = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && Array.isArray((parsed as { games?: unknown }).games)
        ? (parsed as { games: unknown[] }).games
        : null;
    if (!rows) {
      throw new AdapterUnavailableError("JSON must be an array or { games: [] }", "json");
    }
    return rows as GameRecord[];
  }

  async validate(data: GameRecord[]): Promise<void> {
    const issues = validateGameRows(data);
    if (issues.length) throw new AdapterValidationError("JsonAdapter", issues);
  }

  async normalize(data: GameRecord[]): Promise<GameRecord[]> {
    return data.map((row) => normalizeGameRow(row as unknown as Record<string, unknown>));
  }

  load() {
    return runAdapterLoad(this);
  }
}

export { listField };
