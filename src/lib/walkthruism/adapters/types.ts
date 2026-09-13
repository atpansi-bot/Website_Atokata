/**
 * Data Source Layer — adapter abstraction (build/CI + server only).
 * Browser never instantiates network adapters that hold secrets.
 */

export type SourceKind =
  | "google-sheets"
  | "github-content"
  | "json"
  | "markdown"
  | "external-api"
  | "snapshot";

export type SourceStatus = "ok" | "unavailable" | "partial" | "skipped";

export interface AdapterResult<T> {
  status: SourceStatus;
  source: SourceKind;
  data: T[];
  /** Human-readable status; never hide failures */
  message: string;
  fetchedAt: string;
  /** Path or URL label without secrets */
  origin: string;
}

export interface DataSourceAdapter<T> {
  readonly kind: SourceKind;
  fetch(): Promise<T[]>;
  validate(data: T[]): Promise<void>;
  normalize(data: T[]): Promise<T[]>;
  /** Optional: full pipeline with failure semantics */
  load(): Promise<AdapterResult<T>>;
}

/** Minimal game row used across adapters */
export interface GameRecord {
  id: string;
  slug: string;
  title: string;
  release_year: number;
  developer: string;
  publisher: string;
  summary: string;
  metacritic: number | null;
  series_id: string | null;
  genres: string[];
  platforms: string[];
  status: string;
  contentVisibility: string;
}

export class AdapterValidationError extends Error {
  constructor(
    message: string,
    public readonly issues: string[],
  ) {
    super(message);
    this.name = "AdapterValidationError";
  }
}

export class AdapterUnavailableError extends Error {
  constructor(
    message: string,
    public readonly kind: SourceKind,
  ) {
    super(message);
    this.name = "AdapterUnavailableError";
  }
}
