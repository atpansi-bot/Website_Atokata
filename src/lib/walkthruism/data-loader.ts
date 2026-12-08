/**
 * Walkthruism Data Size Optimization Loader
 * Provides:
 * - Normalized entity resolution
 * - Chunked data fetching (games/a-m.json, games/m-z.json, etc.)
 * - Split per-game fetching (characters/game-id.json, guides/game-id/...)
 * - High performance multi-tier caching (Memory + SessionStorage + In-flight deduplication)
 * - Compressed payload handling
 */

import { DATASET_VERSION } from "../attribution/versioning.ts";

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const MEMORY_CACHE = new Map<string, CacheEntry<unknown>>();
const INFLIGHT_REQUESTS = new Map<string, Promise<unknown>>();

const DEFAULT_MEMORY_TTL_MS = 5 * 60 * 1000; // 5 minutes
const DEFAULT_STORAGE_TTL_MS = 60 * 60 * 1000; // 1 hour

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/**
 * Appends the active deterministic dataset version as a query parameter
 * to guarantee optimal CDN caching and avoid unnecessary database requests.
 */
export function withDatasetVersion(url: string, version: string = DATASET_VERSION): string {
  if (!url || url.includes("?v=") || url.includes("&v=")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${encodeURIComponent(version)}`;
}

function getSessionItem<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.sessionStorage.getItem(`walkthruism:${key}`);
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - entry.timestamp > DEFAULT_STORAGE_TTL_MS) {
      window.sessionStorage.removeItem(`walkthruism:${key}`);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

function setSessionItem<T>(key: string, data: T): void {
  if (!isBrowser()) return;
  try {
    const entry: CacheEntry<T> = { data, timestamp: Date.now() };
    window.sessionStorage.setItem(`walkthruism:${key}`, JSON.stringify(entry));
  } catch {
    // Quota exceeded or disabled storage in iframe sandbox
  }
}

/**
 * Multi-tier cached JSON fetcher with in-flight deduplication and compression support.
 */
export async function fetchCachedJson<T>(
  url: string,
  options?: { ttlMs?: number; skipStorage?: boolean; versioned?: boolean },
): Promise<T> {
  const finalUrl = options?.versioned ? withDatasetVersion(url) : url;
  const ttl = options?.ttlMs ?? DEFAULT_MEMORY_TTL_MS;
  const cacheKey = finalUrl;

  // 1. In-memory check
  const mem = MEMORY_CACHE.get(cacheKey);
  if (mem && Date.now() - mem.timestamp < ttl) {
    return mem.data as T;
  }

  // 2. SessionStorage check
  if (!options?.skipStorage) {
    const stored = getSessionItem<T>(cacheKey);
    if (stored !== null) {
      MEMORY_CACHE.set(cacheKey, { data: stored, timestamp: Date.now() });
      return stored;
    }
  }

  // 3. In-flight request deduplication
  if (INFLIGHT_REQUESTS.has(cacheKey)) {
    return INFLIGHT_REQUESTS.get(cacheKey) as Promise<T>;
  }

  const fetchPromise = (async () => {
    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          "Accept-Encoding": "gzip, deflate, br",
        },
      });

      if (!res.ok) {
        throw new Error(`[data-loader] HTTP ${res.status} fetching ${url}`);
      }

      const data = (await res.json()) as T;
      MEMORY_CACHE.set(cacheKey, { data, timestamp: Date.now() });
      if (!options?.skipStorage) {
        setSessionItem(cacheKey, data);
      }
      return data;
    } finally {
      INFLIGHT_REQUESTS.delete(cacheKey);
    }
  })();

  INFLIGHT_REQUESTS.set(cacheKey, fetchPromise);
  return fetchPromise;
}

// ——— CHUNKED GAMES LOADER (games/a-z.json, games/m-z.json, games/a-m.json) ———

export type GameChunkRange = "a-m" | "m-z" | "0-9" | "a-z";

export interface GamesManifest {
  total: number;
  chunks: Record<string, { count: number; file: string; range: string }>;
  updatedAt: string;
}

export async function fetchGamesManifest(): Promise<GamesManifest> {
  return fetchCachedJson<GamesManifest>("/walkthruism/data/games/manifest.json");
}

export async function fetchGamesChunk<T = unknown>(
  range: GameChunkRange = "a-z",
): Promise<T[]> {
  const file = `/walkthruism/data/games/${range}.json`;
  return fetchCachedJson<T[]>(file);
}

export async function fetchGameDetail<T = unknown>(slugOrId: string): Promise<T | null> {
  try {
    return await fetchCachedJson<T>(`/walkthruism/data/games/${slugOrId}.json`);
  } catch {
    return null;
  }
}

// ——— SPLIT GUIDES PER GAME (guides/game-id/...) ———

export interface GuidesManifest {
  total: number;
  gamesCount: number;
  games: string[];
  updatedAt: string;
}

export async function fetchGuidesManifest(): Promise<GuidesManifest> {
  return fetchCachedJson<GuidesManifest>("/walkthruism/data/guides/manifest.json");
}

export async function fetchGameGuides<T = unknown>(gameIdOrSlug: string): Promise<T[]> {
  try {
    return await fetchCachedJson<T[]>(`/walkthruism/data/guides/${gameIdOrSlug}/index.json`);
  } catch {
    return [];
  }
}

export async function fetchGuide<T = unknown>(
  gameIdOrSlug: string,
  guideSlug: string,
): Promise<T | null> {
  try {
    // 1. Try per-game chunk: guides/game-id/guide-slug.json
    return await fetchCachedJson<T>(`/walkthruism/data/guides/${gameIdOrSlug}/${guideSlug}.json`);
  } catch {
    try {
      // 2. Fallback to direct top-level guide slug: guides/guide-slug.json
      return await fetchCachedJson<T>(`/walkthruism/data/guides/${guideSlug}.json`);
    } catch {
      return null;
    }
  }
}

// ——— SPLIT CHARACTERS PER GAME (characters/game-id.json) ———

export interface CharactersPerGamePayload<T = unknown> {
  gameId: string;
  gameSlug: string;
  count: number;
  characters: T[];
}

export async function fetchGameCharacters<T = unknown>(
  gameIdOrSlug: string,
): Promise<T[]> {
  try {
    const payload = await fetchCachedJson<CharactersPerGamePayload<T>>(
      `/walkthruism/data/characters/${gameIdOrSlug}.json`,
    );
    return payload.characters || [];
  } catch {
    return [];
  }
}

// ——— SPLIT MONSTERS PER GAME (monsters/game-id.json) ———

export interface MonstersPerGamePayload<T = unknown> {
  gameId: string;
  gameSlug: string;
  count: number;
  monsters: T[];
}

export async function fetchGameMonsters<T = unknown>(
  gameIdOrSlug: string,
): Promise<T[]> {
  try {
    const payload = await fetchCachedJson<MonstersPerGamePayload<T>>(
      `/walkthruism/data/monsters/${gameIdOrSlug}.json`,
    );
    return payload.monsters || [];
  } catch {
    return [];
  }
}

// ——— SPLIT STAGES PER GAME (stages/game-id.json) ———

export interface StagesPerGamePayload<T = unknown> {
  gameId: string;
  gameSlug: string;
  count: number;
  stages: T[];
}

export async function fetchGameStages<T = unknown>(
  gameIdOrSlug: string,
): Promise<T[]> {
  try {
    const payload = await fetchCachedJson<StagesPerGamePayload<T>>(
      `/walkthruism/data/stages/${gameIdOrSlug}.json`,
    );
    return payload.stages || [];
  } catch {
    return [];
  }
}

// ——— SPLIT UPDATES PER GAME (updates/game-id.json) ———

export interface UpdatesPerGamePayload<T = unknown> {
  gameId: string;
  gameSlug: string;
  count: number;
  patches: T[];
}

export async function fetchGameUpdates<T = unknown>(
  gameIdOrSlug: string,
): Promise<T[]> {
  try {
    const payload = await fetchCachedJson<UpdatesPerGamePayload<T>>(
      `/walkthruism/data/updates/${gameIdOrSlug}.json`,
    );
    return payload.patches || [];
  } catch {
    return [];
  }
}

// ——— SPLIT CURRENCY PER GAME (currency/game-id.json) ———

export interface CurrencyPerGamePayload<T = unknown> {
  gameId: string;
  gameSlug: string;
  count: number;
  profiles: T[];
}

export async function fetchGameCurrency<T = unknown>(
  gameIdOrSlug: string,
): Promise<T[]> {
  try {
    const payload = await fetchCachedJson<CurrencyPerGamePayload<T>>(
      `/walkthruism/data/currency/${gameIdOrSlug}.json`,
    );
    return payload.profiles || [];
  } catch {
    return [];
  }
}

// ——— CACHE MANAGEMENT UTILITIES ———

export function clearDataCache(): void {
  MEMORY_CACHE.clear();
  INFLIGHT_REQUESTS.clear();
  if (isBrowser()) {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith("walkthruism:")) keysToRemove.push(k);
      }
      for (const k of keysToRemove) window.sessionStorage.removeItem(k);
    } catch {
      // Ignore
    }
  }
}

export function getCacheStats() {
  return {
    memoryEntries: MEMORY_CACHE.size,
    inflightCount: INFLIGHT_REQUESTS.size,
  };
}

// ——— SNAPSHOT & FRESHNESS METADATA ———

export interface FreshnessMetadata {
  generatedAt?: string;
  sourceUpdatedAt?: string;
  datasetVersion?: string;
  freshness: "live" | "snapshot-fallback" | "stale" | "unavailable";
  isSnapshotFallback: boolean;
  sourceStatus: "ok" | "unavailable" | "partial" | "skipped";
  snapshotTimestamp?: string | null;
  lastCheckedAt: string;
  lastValidatedAt?: string | null;
  primarySource: string;
  warning?: string | null;
  itemCounts?: {
    games: number;
    guides?: number;
    genres?: number;
    platforms?: number;
    characters?: number;
  };
}

export async function fetchFreshnessMetadata(): Promise<FreshnessMetadata | null> {
  try {
    return await fetchCachedJson<FreshnessMetadata>("/walkthruism/data/freshness.json", {
      ttlMs: 30 * 1000,
    });
  } catch {
    return null;
  }
}

export async function fetchLastKnownValidSnapshot<T = unknown>(): Promise<{
  metadata: Record<string, unknown>;
  data: { games: T[]; guides?: unknown[] };
} | null> {
  try {
    return await fetchCachedJson<{
      metadata: Record<string, unknown>;
      data: { games: T[]; guides?: unknown[] };
    }>("/walkthruism/data/snapshots/last-known-valid.json", {
      ttlMs: 60 * 1000,
    });
  } catch {
    return null;
  }
}
