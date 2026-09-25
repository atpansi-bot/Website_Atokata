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

export type FreshnessStatus = "live" | "snapshot-fallback" | "stale" | "unavailable";

export interface FreshnessMetadata {
  generatedAt?: string;
  sourceUpdatedAt?: string;
  datasetVersion?: string;
  freshness: FreshnessStatus;
  isSnapshotFallback: boolean;
  sourceStatus: SourceStatus;
  snapshotTimestamp?: string | null;
  lastCheckedAt: string;
  lastValidatedAt?: string | null;
  primarySource: SourceKind | string;
  warning?: string | null;
  itemCounts?: {
    games: number;
    guides?: number;
    genres?: number;
    platforms?: number;
    characters?: number;
  };
}

export interface ValidatedSnapshotData<T = GameRecord> {
  metadata: {
    generatedAt?: string;
    sourceUpdatedAt?: string;
    datasetVersion?: string;
    version: string;
    savedAt: string;
    validatedAt: string;
    source: SourceKind | string;
    status: "valid";
    freshness: FreshnessStatus;
    isSnapshotFallback: boolean;
    itemCounts: {
      games: number;
      guides?: number;
      genres?: number;
      platforms?: number;
      characters?: number;
    };
  };
  data: {
    games: T[];
    guides?: unknown[];
    genres?: unknown[];
    platforms?: unknown[];
    characters?: unknown[];
  };
}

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
  public readonly issues: string[];
  constructor(
    message: string,
    issues: string[],
  ) {
    super(message);
    this.name = "AdapterValidationError";
    this.issues = issues;
  }
}

export class AdapterUnavailableError extends Error {
  public readonly kind: SourceKind;
  constructor(
    message: string,
    kind: SourceKind,
  ) {
    super(message);
    this.name = "AdapterUnavailableError";
    this.kind = kind;
  }
}
