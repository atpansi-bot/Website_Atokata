import Fuse from "fuse.js";
import type { FilterCriteria, FilterableGame } from "./types";
import { sortGames } from "./sort";
import { matchAnd, matchOr, matchNot, gameLabelBag, norm } from "./boolean";

function includesName(list: string[] | undefined, query: string): boolean {
  if (!query.trim()) return true;
  const q = norm(query);
  return (list || []).some((x) => {
    const v = norm(x);
    return v.includes(q) || q.includes(v);
  });
}

function fieldMatch(value: string | undefined, query: string | undefined): boolean {
  if (!query?.trim()) return true;
  if (!value) return false;
  return norm(value).includes(norm(query));
}

/**
 * Structured filters with AND / OR / NOT.
 * - includeGenres + genreMode "or" (default): RPG OR Action
 * - includeGenres + genreMode "and": RPG AND Action
 * - includeTags + tagMode "and" (default): Open World AND Exploration
 * - includeTags + tagMode "or": any tag
 * - exclude / excludeGenres / excludeTags: NOT any of these labels
 */
export function applyStructuredFilters(
  games: FilterableGame[],
  c: FilterCriteria,
): FilterableGame[] {
  return games.filter((g) => {
    if (!fieldMatch(g.title, c.title)) return false;
    if (c.developer && !includesName(g.developers, c.developer)) return false;
    if (c.publisher && !includesName(g.publishers, c.publisher)) return false;
    if (c.studio && !includesName(g.studios, c.studio)) return false;
    if (c.engine && !includesName(g.engines, c.engine)) return false;

    if (c.platform && !includesName(g.platforms, c.platform)) return false;
    if (c.platformIds?.length) {
      if (!c.platformIds.some((pid) => includesName(g.platforms, pid))) return false;
    }

    if (c.operatingSystem && !includesName(g.operatingSystems, c.operatingSystem)) return false;
    if (c.architecture && !includesName(g.architectures, c.architecture)) return false;
    if (c.renderingTechnology && !includesName(g.renderingTechnologies, c.renderingTechnology))
      return false;
    if (
      c.multiplayerArchitecture &&
      !includesName(g.multiplayerArchitectures, c.multiplayerArchitecture)
    )
      return false;

    const genres = [
      ...(c.includeGenres || []),
      ...(c.genre ? [c.genre] : []),
    ];
    const genreMode = c.genreMode ?? "or";
    if (genres.length) {
      const ok = genreMode === "and" ? matchAnd(g.genres, genres) : matchOr(g.genres, genres);
      if (!ok) return false;
    }

    const tags = c.includeTags || [];
    const tagMode = c.tagMode ?? "and";
    if (tags.length) {
      const ok = tagMode === "or" ? matchOr(g.tags, tags) : matchAnd(g.tags, tags);
      if (!ok) return false;
    }

    // NOT: unified exclude + legacy excludeGenres/Tags
    const excludeTokens = [
      ...(c.exclude || []),
      ...(c.excludeGenres || []),
      ...(c.excludeTags || []),
      ...(c.excludeContentDescriptors || []),
    ];
    if (excludeTokens.length) {
      const bag = gameLabelBag(g);
      if (!matchNot(bag, excludeTokens)) return false;
    }

    const year = g.releaseYear ?? null;
    if (c.releaseYearMin != null && (year == null || year < c.releaseYearMin)) return false;
    if (c.releaseYearMax != null && (year == null || year > c.releaseYearMax)) return false;

    if (c.releaseDateFrom && g.releaseDate && g.releaseDate < c.releaseDateFrom) return false;
    if (c.releaseDateTo && g.releaseDate && g.releaseDate > c.releaseDateTo) return false;
    if (c.updatedSince && g.updatedAt && g.updatedAt < c.updatedSince) return false;

    if (c.status?.length && !c.status.map(String).includes(String(g.status))) return false;

    const score = g.ratingScore;
    if (c.ratingMin != null) {
      if (score == null) return false;
      let s = score;
      const docScale = g.ratingScale ?? 100;
      const critScale = c.ratingScale ?? docScale;
      if (docScale !== critScale && docScale && critScale) s = (score / docScale) * critScale;
      if (s < c.ratingMin) return false;
    }
    if (c.ratingMax != null) {
      if (score == null) return false;
      let s = score;
      const docScale = g.ratingScale ?? 100;
      const critScale = c.ratingScale ?? docScale;
      if (docScale !== critScale && docScale && critScale) s = (score / docScale) * critScale;
      if (s > c.ratingMax) return false;
    }
    if (c.ratingSource) {
      if (!g.ratingSource || norm(g.ratingSource) !== norm(c.ratingSource)) return false;
    }
    if (c.ratingVoteMin != null) {
      if (g.ratingVoteCount == null || g.ratingVoteCount < c.ratingVoteMin) return false;
    }

    if (c.businessModels?.length) {
      const set = (g.businessModels || []).map(norm);
      if (!c.businessModels.some((b) => set.includes(norm(b)))) return false;
    }
    if (c.contentDescriptors?.length) {
      if (!matchAnd(g.contentDescriptors || [], c.contentDescriptors)) return false;
    }

    return true;
  });
}

export function filterGames(games: FilterableGame[], criteria: FilterCriteria): FilterableGame[] {
  let pool = games;

  const q = criteria.search?.trim();
  if (q) {
    const fuse = new Fuse(pool, {
      keys: [
        { name: "title", weight: 0.25 },
        { name: "alternativeTitles", weight: 0.1 },
        { name: "developers", weight: 0.1 },
        { name: "publishers", weight: 0.1 },
        { name: "studios", weight: 0.05 },
        { name: "engines", weight: 0.05 },
        { name: "genres", weight: 0.1 },
        { name: "tags", weight: 0.05 },
        { name: "platforms", weight: 0.08 },
        { name: "description", weight: 0.07 },
        { name: "haystack", weight: 0.05 },
      ],
      threshold: 0.4,
      ignoreLocation: true,
    });
    pool = fuse.search(q).map((r) => r.item);
  }

  pool = applyStructuredFilters(pool, criteria);

  // Relevance: keep Fuse order when search query present; otherwise deterministic name-asc
  const mode =
    criteria.sort ??
    (criteria.search?.trim() ? "relevance" : "name-asc");
  return sortGames(pool, mode);
}

export type { FilterCriteria, FilterableGame };
