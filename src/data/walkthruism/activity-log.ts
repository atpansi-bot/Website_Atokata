/**
 * Changelog / activity log derived from the static catalog — not placeholder text.
 * Entries reference games that exist in the dataset.
 */
import catalog from "./generated/catalog.json";

export type ActivityKind = "game" | "guide" | "catalog" | "taxonomy";

export type ActivityEntry = {
  id: string;
  at: string; // ISO date for sort
  kind: ActivityKind;
  title: string;
  summary: string;
  href?: string;
  gameTitle?: string;
  gameSlug?: string;
};

type CatGame = {
  slug: string;
  title: string;
  release_year: number;
  developer: string;
  summary: string;
  metacritic?: number | null;
  genres?: string[];
};

const games = (catalog as { games: CatGame[] }).games;
const stats = (catalog as { stats: { generatedAt?: string; games: number; guides: number; genres: number; platforms: number } }).stats;

/** Build deterministic activity stream from catalog contents. */
export function buildActivityLog(): ActivityEntry[] {
  const entries: ActivityEntry[] = [];

  // Catalog rebuild event
  if (stats.generatedAt) {
    entries.push({
      id: "catalog-sync",
      at: stats.generatedAt,
      kind: "catalog",
      title: "Sinkronisasi katalog statis",
      summary: `${stats.games} game, ${stats.guides} entri terkait, ${stats.genres} genre, ${stats.platforms} platform — dataset dibangun ulang tanpa query runtime.`,
      href: "/walkthruism/games",
    });
  }

  // High-signal games as "tersedia di katalog" events (newest release year first, then title)
  const sorted = [...games].sort((a, b) => b.release_year - a.release_year || a.title.localeCompare(b.title));
  for (const g of sorted.slice(0, 40)) {
    entries.push({
      id: `game-${g.slug}`,
      at: `${g.release_year}-06-15T12:00:00.000Z`,
      kind: "game",
      title: `Entri katalog: ${g.title}`,
      summary: `${g.developer}${g.metacritic != null ? ` · Metacritic ${g.metacritic}` : ""} · ${(g.genres || []).slice(0, 3).join(", ")}`,
      href: `/walkthruism/games/${g.slug}`,
      gameTitle: g.title,
      gameSlug: g.slug,
    });
  }

  entries.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  return entries;
}

export function recentActivity(limit = 3): ActivityEntry[] {
  return buildActivityLog().slice(0, limit);
}

/** Games to feature on the home page — high ratings already in the dataset. */
export function highlightGames(limit = 6): CatGame[] {
  return [...games]
    .filter((g) => g.metacritic != null && g.metacritic >= 90)
    .sort((a, b) => (b.metacritic ?? 0) - (a.metacritic ?? 0) || a.title.localeCompare(b.title))
    .slice(0, limit);
}
