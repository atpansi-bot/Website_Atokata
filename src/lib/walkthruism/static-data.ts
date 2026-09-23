/**
 * Walkthruism static catalog — bundled into the server/client build.
 * Never reads from disk at runtime (Vercel /var/task has no public/ tree for fs).
 */
import catalog from "@/data/walkthruism/generated/catalog.json";
import type {
  WtGameDetail,
  WtGameListItem,
  WtGenre,
  WtGuideDetail,
  WtPlatform,
  WtSearchFilters,
} from "./types";
import { applyContentModeFilter, type ContentMode } from "@/lib/walkthruism/content-mode";

type Catalog = typeof catalog;

const data = catalog as Catalog;

export async function loadStats(): Promise<{
  games: number;
  guides: number;
  genres: number;
  platforms: number;
  generatedAt?: string;
  freshness?: "live" | "snapshot-fallback" | "stale" | "unavailable";
  isSnapshotFallback?: boolean;
  snapshotTimestamp?: string | null;
  sourceStatus?: string;
  warning?: string | null;
}> {
  return data.stats as {
    games: number;
    guides: number;
    genres: number;
    platforms: number;
    generatedAt?: string;
    freshness?: "live" | "snapshot-fallback" | "stale" | "unavailable";
    isSnapshotFallback?: boolean;
    snapshotTimestamp?: string | null;
    sourceStatus?: string;
    warning?: string | null;
  };
}

export async function loadGenres(): Promise<WtGenre[]> {
  return data.genres as WtGenre[];
}

export async function loadPlatforms(): Promise<WtPlatform[]> {
  return data.platforms as WtPlatform[];
}

export async function loadGamesList(): Promise<WtGameListItem[]> {
  return data.games as WtGameListItem[];
}

export async function loadGuidesList(): Promise<
  {
    slug: string;
    title: string;
    summary: string;
    difficulty: string;
    content_kind?: string;
    gameTitle: string;
    gameSlug: string;
  }[]
> {
  return (data.guides as {
    slug: string;
    title: string;
    summary: string;
    difficulty: string;
    content_kind?: string;
    gameTitle: string;
    gameSlug: string;
  }[]).map((g) => ({
    ...g,
    content_kind: g.content_kind ?? "guide",
  }));
}

export async function loadSearchIndex(): Promise<
  { slug: string; title: string; haystack: string; year: number }[]
> {
  return data.searchIndex as { slug: string; title: string; haystack: string; year: number }[];
}

export async function loadGameDetail(slug: string): Promise<WtGameDetail | null> {
  const map = data.gamesBySlug as Record<string, WtGameDetail>;
  return map[slug] ?? null;
}

export async function loadGuideDetail(slug: string): Promise<WtGuideDetail | null> {
  const map = data.guidesBySlug as Record<string, WtGuideDetail>;
  return map[slug] ?? null;
}

/** Pure filter — usable at build time and for client-side refinement. */
export function filterGames(
  games: WtGameListItem[],
  filters: WtSearchFilters,
  contentMode: ContentMode = "safe",
): WtGameListItem[] {
  const q = filters.q?.trim().toLowerCase() ?? "";
  const genre = filters.genre?.trim().toLowerCase() ?? "";
  const platform = filters.platform?.trim().toLowerCase() ?? "";
  const yearMin = filters.yearMin ?? 1970;
  const yearMax = filters.yearMax ?? 2100;
  const sort = filters.sort ?? "title";

  let out = games.filter((g) => {
    if (g.release_year < yearMin || g.release_year > yearMax) return false;
    if (genre) {
      const hit = g.genres.some(
        (x) => x.toLowerCase() === genre || x.toLowerCase().includes(genre) || slugify(x) === genre,
      );
      if (!hit) return false;
    }
    if (platform) {
      const hit = g.platforms.some(
        (x) => x.toLowerCase() === platform || slugify(x) === platform || x.toLowerCase().includes(platform),
      );
      if (!hit) return false;
    }
    if (q) {
      const blob = `${g.title} ${g.developer} ${g.publisher} ${g.summary} ${g.genres.join(" ")}`.toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  });

  out = [...out].sort((a, b) => {
    if (sort === "year") return b.release_year - a.release_year || a.title.localeCompare(b.title);
    if (sort === "metacritic")
      return (b.metacritic ?? -1) - (a.metacritic ?? -1) || a.title.localeCompare(b.title);
    return a.title.localeCompare(b.title);
  });
  // Query-layer content mode (default Safe) — not CSS
  return applyContentModeFilter(
    out.map((g) => ({
      ...g,
      contentVisibility: g.contentVisibility || "safe",
      tags: g.genres || [],
    })),
    contentMode,
  ) as WtGameListItem[];
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
