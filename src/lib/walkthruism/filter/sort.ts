/**
 * Deterministic sort engine for game listings.
 * Primary key from SortMode; ties broken by slug, then id (stable, reproducible).
 */

import type { FilterableGame } from "./types";

export const SORT_MODES = [
  "name-asc",
  "name-desc",
  "rating-desc",
  "rating-asc",
  "release-newest",
  "release-oldest",
  "updated-newest",
  "updated-oldest",
  "reviews-desc",
  "developer-asc",
  "publisher-asc",
  "relevance",
  "popularity",
  // legacy aliases kept for URL compat
  "title",
  "year",
  "rating",
  "updated",
] as const;

export type SortMode = (typeof SORT_MODES)[number];

export type SortOption = {
  id: SortMode;
  label: string;
};

/** UI-facing options (no legacy aliases) */
export const SORT_OPTIONS: SortOption[] = [
  { id: "relevance", label: "Relevance" },
  { id: "name-asc", label: "Name A–Z" },
  { id: "name-desc", label: "Name Z–A" },
  { id: "rating-desc", label: "Rating high–low" },
  { id: "rating-asc", label: "Rating low–high" },
  { id: "release-newest", label: "Newest release" },
  { id: "release-oldest", label: "Oldest release" },
  { id: "updated-newest", label: "Recently updated" },
  { id: "updated-oldest", label: "Least recently updated" },
  { id: "reviews-desc", label: "Most reviewed" },
  { id: "developer-asc", label: "Developer A–Z" },
  { id: "publisher-asc", label: "Publisher A–Z" },
  { id: "popularity", label: "Popularity" },
];

export function isSortMode(v: string | undefined | null): v is SortMode {
  return !!v && (SORT_MODES as readonly string[]).includes(v);
}

/** Normalize legacy sort tokens to canonical modes */
export function normalizeSortMode(v: string | undefined | null): SortMode {
  if (!v) return "name-asc";
  switch (v) {
    case "title":
      return "name-asc";
    case "year":
      return "release-newest";
    case "rating":
      return "rating-desc";
    case "updated":
      return "updated-newest";
    default:
      return isSortMode(v) ? v : "name-asc";
  }
}

function cmpStr(a: string, b: string): number {
  return a.localeCompare(b, "en", { sensitivity: "base", numeric: true });
}

function tieBreak(a: FilterableGame, b: FilterableGame): number {
  const s = cmpStr(a.slug || "", b.slug || "");
  if (s !== 0) return s;
  return cmpStr(a.id || "", b.id || "");
}

function firstName(list: string[] | undefined): string {
  return (list && list[0]) || "";
}

function num(n: number | null | undefined, fallback: number): number {
  return n == null || Number.isNaN(n) ? fallback : n;
}

/**
 * Sort a list in place copy — deterministic for equal primary keys.
 * Missing metrics sort last on "high-first" modes and first on "low-first" where appropriate.
 */
export function sortGames(games: FilterableGame[], mode: SortMode | string | undefined): FilterableGame[] {
  const m = normalizeSortMode(mode);
  const list = [...games];

  list.sort((a, b) => {
    let primary = 0;

    switch (m) {
      case "name-asc":
      case "title":
        primary = cmpStr(a.title, b.title);
        break;
      case "name-desc":
        primary = cmpStr(b.title, a.title);
        break;
      case "rating-desc":
      case "rating":
        // null ratings last
        primary =
          num(b.ratingScore, -1) - num(a.ratingScore, -1) ||
          (a.ratingScore == null && b.ratingScore != null ? 1 : 0) ||
          (b.ratingScore == null && a.ratingScore != null ? -1 : 0);
        break;
      case "rating-asc":
        primary =
          num(a.ratingScore, Number.POSITIVE_INFINITY) -
          num(b.ratingScore, Number.POSITIVE_INFINITY);
        break;
      case "release-newest":
      case "year":
        primary = num(b.releaseYear, -1) - num(a.releaseYear, -1);
        break;
      case "release-oldest":
        primary =
          num(a.releaseYear, Number.POSITIVE_INFINITY) -
          num(b.releaseYear, Number.POSITIVE_INFINITY);
        break;
      case "updated-newest":
      case "updated":
        primary = cmpStr(b.updatedAt || "", a.updatedAt || "");
        break;
      case "updated-oldest":
        primary = cmpStr(a.updatedAt || "", b.updatedAt || "");
        break;
      case "reviews-desc":
        primary = num(b.ratingVoteCount, -1) - num(a.ratingVoteCount, -1);
        break;
      case "developer-asc":
        primary = cmpStr(firstName(a.developers), firstName(b.developers));
        break;
      case "publisher-asc":
        primary = cmpStr(firstName(a.publishers), firstName(b.publishers));
        break;
      case "popularity": {
        // Composite only from real metrics present — no invented popularity scores.
        // popularity ≈ ratingScore * log10(votes+1) when votes exist, else rating, else year.
        const score = (g: FilterableGame) => {
          const r = g.ratingScore;
          const v = g.ratingVoteCount;
          if (r != null && v != null && v > 0) return r * Math.log10(v + 1);
          if (r != null) return r;
          return (g.releaseYear ?? 0) * 0.01;
        };
        primary = score(b) - score(a);
        break;
      }
      case "relevance":
        // Preserve incoming order (Fuse rank); only tie-break when needed
        primary = 0;
        break;
      default:
        primary = cmpStr(a.title, b.title);
    }

    if (primary !== 0) return primary;
    return tieBreak(a, b);
  });

  return list;
}
