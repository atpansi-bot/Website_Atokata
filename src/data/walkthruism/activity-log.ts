/**
 * Activity feed from the live catalog only — never invents game entries.
 */
import catalog from "./generated/catalog.json";

export type ActivityKind = "game" | "guide" | "catalog" | "taxonomy";

export type ActivityEntry = {
  id: string;
  at: string;
  kind: ActivityKind;
  title: string;
  summary: string;
  href?: string;
  gameTitle?: string;
  gameSlug?: string;
};

export type HighlightGame = {
  slug: string;
  title: string;
  release_year: number;
  developer: string;
  summary: string;
  metacritic?: number | null;
  genres?: string[];
};

type CatGame = HighlightGame;

const games = ((catalog as { games?: CatGame[] }).games ?? []) as CatGame[];
const stats = (catalog as {
  stats?: { generatedAt?: string; games: number; guides: number; genres: number; platforms: number };
}).stats ?? { games: 0, guides: 0, genres: 0, platforms: 0 };

/** Games for home “sorotan” — empty when catalog is empty. */
export function highlightGames(limit = 6): HighlightGame[] {
  if (!games.length) return [];
  const ranked = [...games].sort((a, b) => {
    const ma = a.metacritic ?? -1;
    const mb = b.metacritic ?? -1;
    if (mb !== ma) return mb - ma;
    return b.release_year - a.release_year || a.title.localeCompare(b.title);
  });
  return ranked.slice(0, limit);
}

export function buildActivityLog(): ActivityEntry[] {
  const entries: ActivityEntry[] = [];

  if (!games.length) {
    entries.push({
      id: "catalog-empty",
      at: new Date().toISOString(),
      kind: "catalog",
      title: "Katalog sedang disiapkan",
      summary: "Belum ada judul di katalog. Entri akan muncul di sini setelah ditambahkan.",
      href: "/walkthruism/games",
    });
    return entries;
  }

  if (stats.generatedAt) {
    entries.push({
      id: "catalog-sync",
      at: stats.generatedAt,
      kind: "catalog",
      title: "Katalog diperbarui",
      summary: `${stats.games} judul dalam katalog.`,
      href: "/walkthruism/games",
    });
  }

  const sorted = [...games].sort(
    (a, b) => b.release_year - a.release_year || a.title.localeCompare(b.title),
  );
  for (const g of sorted.slice(0, 40)) {
    entries.push({
      id: `game-${g.slug}`,
      at: `${g.release_year}-06-15T12:00:00.000Z`,
      kind: "game",
      title: g.title,
      summary: [g.developer, ...(g.genres || []).slice(0, 3)].filter(Boolean).join(" · "),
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
