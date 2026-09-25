import { readFile, readdir, access } from "node:fs/promises";
import { join } from "node:path";
import type { DataSourceAdapter, GameRecord, AdapterResult } from "./types.ts";
import { AdapterUnavailableError, AdapterValidationError } from "./types.ts";
import { runAdapterLoad } from "./base.ts";
import { normalizeGameRow, validateGameRows } from "./normalize.ts";

/**
 * Loads structured data from GitHub-tracked paths (JSON and/or CSV under a directory).
 * Does not call the GitHub API — uses the checked-out working tree at build time.
 */
export class GitHubContentAdapter implements DataSourceAdapter<GameRecord> {
  readonly kind = "github-content" as const;
  origin: string;
  private readonly dir: string;
  private readonly preferredFile: string;

  constructor(
    dir: string,
    preferredFile = "games.json",
  ) {
    this.dir = dir;
    this.preferredFile = preferredFile;
    this.origin = dir;
  }

  private async exists(p: string) {
    try {
      await access(p);
      return true;
    } catch {
      return false;
    }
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
    const jsonPath = join(this.dir, this.preferredFile);
    const csvPath = join(this.dir, "games.csv");
    if (await this.exists(jsonPath)) {
      const parsed = JSON.parse(await readFile(jsonPath, "utf8")) as unknown;
      const rows = Array.isArray(parsed)
        ? parsed
        : (parsed as { games?: unknown[] }).games;
      if (!Array.isArray(rows)) {
        throw new AdapterUnavailableError("github JSON shape invalid", "github-content");
      }
      return rows as GameRecord[];
    }
    if (await this.exists(csvPath)) {
      return this.parseCsv(await readFile(csvPath, "utf8")) as unknown as GameRecord[];
    }
    // list dir for diagnostics
    let listing = "";
    try {
      listing = (await readdir(this.dir)).join(", ");
    } catch {
      listing = "(dir missing)";
    }
    throw new AdapterUnavailableError(
      `No games.json/games.csv in ${this.dir} [${listing}]`,
      "github-content",
    );
  }

  async validate(data: GameRecord[]): Promise<void> {
    const issues = validateGameRows(data);
    if (issues.length) throw new AdapterValidationError("GitHubContentAdapter", issues);
  }

  async normalize(data: GameRecord[]): Promise<GameRecord[]> {
    return data.map((row) => normalizeGameRow(row as unknown as Record<string, unknown>));
  }

  load(): Promise<AdapterResult<GameRecord>> {
    return runAdapterLoad(this);
  }
}
