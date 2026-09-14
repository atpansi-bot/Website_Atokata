/**
 * Lazy-load search indexes from CDN/static paths.
 * Never import the full relational DB in the browser.
 */

export type IndexType = "games" | "characters" | "weapons" | "guides" | "global";

type IndexPayload<T = Record<string, unknown>> = {
  type?: string;
  version?: number;
  count?: number;
  documents?: T[];
  totals?: Record<string, number>;
  indexes?: Record<string, { file: string; count: number; chunked?: boolean }>;
};

const BASE = "/walkthruism/data/search";

const cache = new Map<string, unknown>();

async function fetchJson<T>(url: string): Promise<T | null> {
  if (cache.has(url)) return cache.get(url) as T;
  try {
    const res = await fetch(url, { credentials: "omit" });
    if (!res.ok) return null;
    const data = (await res.json()) as T;
    cache.set(url, data);
    return data;
  } catch {
    return null;
  }
}

/** Manifest: which indexes exist and whether chunked */
export async function loadSearchManifest() {
  return fetchJson<IndexPayload["indexes"]>(`${BASE}/manifest.json`);
}

export async function loadGlobalIndex() {
  return fetchJson<IndexPayload>(`${BASE}/global-index.json`);
}

/**
 * Load one entity index. If chunked and `letter` given, load only that letter chunk.
 * If chunked and no letter, load full *-index.json (still smaller than DB).
 */
export async function loadTypeIndex<T = Record<string, unknown>>(
  type: IndexType,
  options?: { letter?: string },
): Promise<T[]> {
  if (type === "global") {
    const g = await loadGlobalIndex();
    return (g?.documents || []) as T[];
  }

  const letter = options?.letter?.toUpperCase();
  if (letter) {
    const key = letter >= "A" && letter <= "Z" ? letter : "#";
    const chunk = await fetchJson<{ documents?: T[] }>(
      `${BASE}/chunks/${type}/search-${key}.json`,
    );
    if (chunk?.documents) return chunk.documents;
  }

  const file =
    type === "games"
      ? "games-index.json"
      : type === "characters"
        ? "characters-index.json"
        : type === "weapons"
          ? "weapons-index.json"
          : "guides-index.json";

  const payload = await fetchJson<IndexPayload<T>>(`${BASE}/${file}`);
  return payload?.documents || [];
}

/** Prefetch only games safe index (default browse) */
export async function loadGamesIndexLazy(): Promise<Record<string, unknown>[]> {
  return loadTypeIndex("games");
}

export function clearIndexCache() {
  cache.clear();
}
