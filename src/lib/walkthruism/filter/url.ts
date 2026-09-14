/**
 * URL Query Engine for Walkthruism game filters.
 *
 * - Only known keys are kept
 * - Invalid values ignored (not thrown)
 * - Duplicate list tokens deduped (order preserved)
 * - Numbers must be finite; out-of-range clamped or dropped
 * - Round-trip: searchToCriteria(criteriaToSearch(c)) stable for defined fields
 * - Refresh-safe: state lives in the URL; validateSearch runs on every load
 *
 * Clean shape:
 *   /games?genre=rpg,action&genreMode=and&platform=pc&ratingMin=80&yearMin=2020&tag=open-world&exclude=horror&sort=rating-desc
 */
import type { BooleanMode, FilterCriteria } from "./types";
import { isSortMode, normalizeSortMode, type SortMode } from "./sort";

/** Flat string map written to / read from the location search object */
export type FilterSearchParams = {
  q?: string;
  title?: string;
  developer?: string;
  publisher?: string;
  studio?: string;
  engine?: string;
  platform?: string;
  genre?: string;
  genreMode?: string;
  tag?: string;
  tagMode?: string;
  exclude?: string;
  yearMin?: string;
  yearMax?: string;
  status?: string;
  ratingMin?: string;
  ratingMax?: string;
  ratingSource?: string;
  business?: string;
  sort?: string;
  preset?: string;
};

const KNOWN_KEYS = [
  "q",
  "title",
  "developer",
  "publisher",
  "studio",
  "engine",
  "platform",
  "genre",
  "genreMode",
  "tag",
  "tagMode",
  "exclude",
  "yearMin",
  "yearMax",
  "status",
  "ratingMin",
  "ratingMax",
  "ratingSource",
  "business",
  "sort",
  "preset",
] as const;

const STATUS_SET = new Set([
  "released",
  "early-access",
  "upcoming",
  "cancelled",
  "discontinued",
]);

const MAX_STR = 200;
const MAX_LIST_ITEM = 80;
const MAX_LIST_LEN = 32;

function asString(v: unknown): string | undefined {
  if (v == null) return undefined;
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  if (Array.isArray(v)) {
    // Duplicate query keys → array in some routers; join first defined strings
    const parts = v
      .map((x) => (typeof x === "string" ? x : typeof x === "number" ? String(x) : ""))
      .filter(Boolean);
    return parts.length ? parts.join(",") : undefined;
  }
  return undefined;
}

function sanitizeStr(v: string | undefined, max = MAX_STR): string | undefined {
  if (!v) return undefined;
  const t = v.trim().slice(0, max);
  return t || undefined;
}

/** Split comma/pipe lists; dedupe case-insensitively; drop empties. */
export function splitList(v: string | undefined): string[] {
  if (!v?.trim()) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of v.split(/[,|]/)) {
    const s = part.trim().slice(0, MAX_LIST_ITEM);
    if (!s) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= MAX_LIST_LEN) break;
  }
  return out;
}

function joinList(arr: string[] | undefined): string | undefined {
  if (!arr?.length) return undefined;
  const deduped = splitList(arr.join(","));
  return deduped.length ? deduped.join(",") : undefined;
}

function parseYear(v: string | undefined): number | undefined {
  if (!v?.trim()) return undefined;
  const n = Number(v.trim());
  if (!Number.isFinite(n)) return undefined;
  const y = Math.round(n);
  if (y < 1970 || y > 2100) return undefined;
  return y;
}

function parseRating(v: string | undefined): number | undefined {
  if (!v?.trim()) return undefined;
  const n = Number(v.trim());
  if (!Number.isFinite(n)) return undefined;
  if (n < 0 || n > 100) return undefined;
  return n;
}

function parseGenreMode(v: string | undefined): BooleanMode {
  return v === "and" ? "and" : "or";
}

function parseTagMode(v: string | undefined): BooleanMode {
  return v === "or" ? "or" : "and";
}

function parseStatusList(v: string | undefined): FilterCriteria["status"] {
  const list = splitList(v).filter((x) => STATUS_SET.has(x));
  return list.length ? (list as FilterCriteria["status"]) : undefined;
}

function parseSort(v: string | undefined): SortMode | undefined {
  if (!v?.trim()) return undefined;
  if (!isSortMode(v) && !v) return undefined;
  try {
    return normalizeSortMode(v);
  } catch {
    return undefined;
  }
}

/** Criteria → clean URL params (omit empty / defaults). */
export function criteriaToSearch(c: FilterCriteria): FilterSearchParams {
  const out: FilterSearchParams = {};

  const q = sanitizeStr(c.search);
  if (q) out.q = q;
  const title = sanitizeStr(c.title);
  if (title) out.title = title;
  const developer = sanitizeStr(c.developer);
  if (developer) out.developer = developer;
  const publisher = sanitizeStr(c.publisher);
  if (publisher) out.publisher = publisher;
  const studio = sanitizeStr(c.studio);
  if (studio) out.studio = studio;
  const engine = sanitizeStr(c.engine);
  if (engine) out.engine = engine;
  const platform = sanitizeStr(c.platform);
  if (platform) out.platform = platform;

  const genres = c.includeGenres?.length
    ? c.includeGenres
    : c.genre
      ? [c.genre]
      : [];
  const genreJoined = joinList(genres);
  if (genreJoined) out.genre = genreJoined;
  if (c.genreMode === "and") out.genreMode = "and";

  const tagJoined = joinList(c.includeTags);
  if (tagJoined) out.tag = tagJoined;
  if (c.tagMode === "or") out.tagMode = "or";

  const exclude = joinList([
    ...(c.exclude || []),
    ...(c.excludeGenres || []),
    ...(c.excludeTags || []),
  ]);
  if (exclude) out.exclude = exclude;

  if (c.releaseYearMin != null && Number.isFinite(c.releaseYearMin)) {
    const y = parseYear(String(c.releaseYearMin));
    if (y != null) out.yearMin = String(y);
  }
  if (c.releaseYearMax != null && Number.isFinite(c.releaseYearMax)) {
    const y = parseYear(String(c.releaseYearMax));
    if (y != null) out.yearMax = String(y);
  }

  if (c.status?.length) {
    const st = parseStatusList(c.status.join(","));
    if (st?.length) out.status = st.join(",");
  }

  if (c.ratingMin != null) {
    const r = parseRating(String(c.ratingMin));
    if (r != null) out.ratingMin = String(r);
  }
  if (c.ratingMax != null) {
    const r = parseRating(String(c.ratingMax));
    if (r != null) out.ratingMax = String(r);
  }
  const rs = sanitizeStr(c.ratingSource, 64);
  if (rs) out.ratingSource = rs;

  const business = joinList(c.businessModels);
  if (business) out.business = business;

  if (c.sort) {
    const sm = normalizeSortMode(c.sort);
    if (sm !== "name-asc") out.sort = sm;
  }
  const preset = sanitizeStr(c.preset, 64);
  if (preset) out.preset = preset;

  return out;
}

/** URL params → FilterCriteria (invalid pieces dropped). */
export function searchToCriteria(s: FilterSearchParams): FilterCriteria {
  const genres = splitList(s.genre);
  const tags = splitList(s.tag);
  const exclude = splitList(s.exclude);
  const status = parseStatusList(s.status);
  const yearMin = parseYear(s.yearMin);
  const yearMax = parseYear(s.yearMax);
  const ratingMin = parseRating(s.ratingMin);
  const ratingMax = parseRating(s.ratingMax);
  const sort = parseSort(s.sort);
  const business = splitList(s.business);

  let yMin = yearMin;
  let yMax = yearMax;
  if (yMin != null && yMax != null && yMin > yMax) {
    // swap rather than drop
    [yMin, yMax] = [yMax, yMin];
  }

  let rMin = ratingMin;
  let rMax = ratingMax;
  if (rMin != null && rMax != null && rMin > rMax) {
    [rMin, rMax] = [rMax, rMin];
  }

  return {
    search: sanitizeStr(s.q),
    title: sanitizeStr(s.title),
    developer: sanitizeStr(s.developer),
    publisher: sanitizeStr(s.publisher),
    studio: sanitizeStr(s.studio),
    engine: sanitizeStr(s.engine),
    platform: sanitizeStr(s.platform),
    includeGenres: genres.length ? genres : undefined,
    genreMode: parseGenreMode(s.genreMode),
    includeTags: tags.length ? tags : undefined,
    tagMode: parseTagMode(s.tagMode),
    exclude: exclude.length ? exclude : undefined,
    excludeGenres: undefined,
    excludeTags: undefined,
    releaseYearMin: yMin,
    releaseYearMax: yMax,
    status,
    ratingMin: rMin,
    ratingMax: rMax,
    ratingSource: sanitizeStr(s.ratingSource, 64),
    ratingScale: rMin != null || rMax != null ? 100 : undefined,
    businessModels: business.length ? business : undefined,
    sort,
    preset: sanitizeStr(s.preset, 64),
  };
}

/**
 * TanStack Router validateSearch — strip unknown keys, coerce arrays, ignore junk.
 * Never throws; never invents filter values.
 */
export function validateFilterSearch(raw: Record<string, unknown>): FilterSearchParams {
  const out: FilterSearchParams = {};
  for (const key of KNOWN_KEYS) {
    const s = sanitizeStr(asString(raw[key]));
    if (s != null) {
      (out as Record<string, string>)[key] = s;
    }
  }

  // Drop invalid enums early so URL stays clean after navigation
  if (out.genreMode && out.genreMode !== "and" && out.genreMode !== "or") {
    delete out.genreMode;
  }
  if (out.tagMode && out.tagMode !== "and" && out.tagMode !== "or") {
    delete out.tagMode;
  }
  if (out.yearMin && parseYear(out.yearMin) == null) delete out.yearMin;
  if (out.yearMax && parseYear(out.yearMax) == null) delete out.yearMax;
  if (out.ratingMin && parseRating(out.ratingMin) == null) delete out.ratingMin;
  if (out.ratingMax && parseRating(out.ratingMax) == null) delete out.ratingMax;
  if (out.status) {
    const st = parseStatusList(out.status);
    if (!st?.length) delete out.status;
    else out.status = st.join(",");
  }
  if (out.sort) {
    const sm = parseSort(out.sort);
    if (!sm || sm === "name-asc") delete out.sort;
    else out.sort = sm;
  }
  if (out.genre) out.genre = joinList(splitList(out.genre));
  if (out.tag) out.tag = joinList(splitList(out.tag));
  if (out.exclude) out.exclude = joinList(splitList(out.exclude));
  if (out.business) out.business = joinList(splitList(out.business));

  return out;
}

/** Parse from URLSearchParams (middleware / SSR helpers). */
export function parseSearchParamsString(search: string): FilterSearchParams {
  const qs = search.startsWith("?") ? search.slice(1) : search;
  const sp = new URLSearchParams(qs);
  const raw: Record<string, unknown> = {};
  for (const key of KNOWN_KEYS) {
    const all = sp.getAll(key);
    if (all.length === 0) continue;
    // duplicates → merge as comma list then dedupe in validate
    raw[key] = all.length === 1 ? all[0] : all.join(",");
  }
  return validateFilterSearch(raw);
}

/** Stable stringify for tests / equality (sorted keys). */
export function serializeFilterSearch(s: FilterSearchParams): string {
  const keys = KNOWN_KEYS.filter((k) => s[k]);
  const sp = new URLSearchParams();
  for (const k of keys) {
    const v = s[k];
    if (v) sp.set(k, v);
  }
  return sp.toString();
}
