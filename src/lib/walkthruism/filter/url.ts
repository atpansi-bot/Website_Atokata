/**
 * Serialize / parse filter state to URL search params.
 * Bookmarkable, shareable, refresh-safe.
 *
 * Example:
 *   /games?genre=rpg,action&tag=open-world,exploration&exclude=horror,gacha&sort=rating
 */
import type { BooleanMode, FilterCriteria } from "./types";
import { isSortMode, normalizeSortMode, type SortMode } from "./sort";

export type FilterSearchParams = Record<string, string | undefined>;

function splitList(v: string | undefined): string[] {
  if (!v?.trim()) return [];
  return v
    .split(/[,|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function joinList(arr: string[] | undefined): string | undefined {
  if (!arr?.length) return undefined;
  return arr.join(",");
}

/** Criteria → flat URL params (only defined keys) */
export function criteriaToSearch(c: FilterCriteria): FilterSearchParams {
  const out: FilterSearchParams = {};
  if (c.search) out.q = c.search;
  if (c.title) out.title = c.title;
  if (c.developer) out.developer = c.developer;
  if (c.publisher) out.publisher = c.publisher;
  if (c.studio) out.studio = c.studio;
  if (c.engine) out.engine = c.engine;
  if (c.platform) out.platform = c.platform;

  const genres = c.includeGenres?.length ? c.includeGenres : c.genre ? [c.genre] : [];
  if (genres.length) out.genre = joinList(genres);
  if (c.genreMode && c.genreMode !== "or") out.genreMode = c.genreMode;

  if (c.includeTags?.length) out.tag = joinList(c.includeTags);
  if (c.tagMode && c.tagMode !== "and") out.tagMode = c.tagMode;

  const exclude = [
    ...(c.exclude || []),
    ...(c.excludeGenres || []),
    ...(c.excludeTags || []),
  ];
  // unique
  const excl = [...new Set(exclude.map((x) => x.trim()).filter(Boolean))];
  if (excl.length) out.exclude = joinList(excl);

  if (c.releaseYearMin != null) out.yearMin = String(c.releaseYearMin);
  if (c.releaseYearMax != null) out.yearMax = String(c.releaseYearMax);
  if (c.status?.length) out.status = c.status.join(",");
  if (c.ratingMin != null) out.ratingMin = String(c.ratingMin);
  if (c.ratingMax != null) out.ratingMax = String(c.ratingMax);
  if (c.ratingSource) out.ratingSource = c.ratingSource;
  if (c.businessModels?.length) out.business = joinList(c.businessModels);
  if (c.sort) {
    const sm = normalizeSortMode(c.sort);
    if (sm !== "name-asc") out.sort = sm;
  }
  if (c.preset) out.preset = c.preset;
  return out;
}

/** URL params → FilterCriteria */
export function searchToCriteria(s: FilterSearchParams): FilterCriteria {
  const genreMode = (s.genreMode === "and" ? "and" : "or") as BooleanMode;
  const tagMode = (s.tagMode === "or" ? "or" : "and") as BooleanMode;
  const genres = splitList(s.genre);
  const tags = splitList(s.tag);
  const exclude = splitList(s.exclude);
  const statusRaw = splitList(s.status);
  const status = statusRaw.filter((x) =>
    ["released", "early-access", "upcoming", "cancelled", "discontinued"].includes(x),
  ) as FilterCriteria["status"];

  const sort: SortMode | undefined = s.sort
    ? normalizeSortMode(s.sort)
    : undefined;

  return {
    search: s.q || undefined,
    title: s.title || undefined,
    developer: s.developer || undefined,
    publisher: s.publisher || undefined,
    studio: s.studio || undefined,
    engine: s.engine || undefined,
    platform: s.platform || undefined,
    includeGenres: genres.length ? genres : undefined,
    genreMode,
    includeTags: tags.length ? tags : undefined,
    tagMode,
    exclude: exclude.length ? exclude : undefined,
    excludeGenres: undefined,
    excludeTags: undefined,
    releaseYearMin: s.yearMin ? Number(s.yearMin) : undefined,
    releaseYearMax: s.yearMax ? Number(s.yearMax) : undefined,
    status: status?.length ? status : undefined,
    ratingMin: s.ratingMin ? Number(s.ratingMin) : undefined,
    ratingMax: s.ratingMax ? Number(s.ratingMax) : undefined,
    ratingSource: s.ratingSource || undefined,
    ratingScale: s.ratingMin || s.ratingMax ? 100 : undefined,
    businessModels: splitList(s.business).length ? splitList(s.business) : undefined,
    sort,
    preset: s.preset || undefined,
  };
}

/** TanStack validateSearch helper */
export function validateFilterSearch(s: Record<string, unknown>): FilterSearchParams {
  const str = (k: string) => (typeof s[k] === "string" ? (s[k] as string) : undefined);
  return {
    q: str("q"),
    title: str("title"),
    developer: str("developer"),
    publisher: str("publisher"),
    studio: str("studio"),
    engine: str("engine"),
    platform: str("platform"),
    genre: str("genre"),
    genreMode: str("genreMode"),
    tag: str("tag"),
    tagMode: str("tagMode"),
    exclude: str("exclude"),
    yearMin: str("yearMin"),
    yearMax: str("yearMax"),
    status: str("status"),
    ratingMin: str("ratingMin"),
    ratingMax: str("ratingMax"),
    ratingSource: str("ratingSource"),
    business: str("business"),
    sort: str("sort"),
    preset: str("preset"),
  };
}
