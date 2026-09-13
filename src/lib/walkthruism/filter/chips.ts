import type { FilterCriteria } from "./types";
import { normalizeSortMode } from "./sort";

export type ActiveFilterChip = {
  id: string;
  label: string;
  /** Key group for removal */
  key:
    | "search"
    | "title"
    | "developer"
    | "publisher"
    | "studio"
    | "engine"
    | "platform"
    | "genre"
    | "tag"
    | "exclude"
    | "yearMin"
    | "yearMax"
    | "status"
    | "ratingMin"
    | "ratingMax"
    | "business"
    | "preset"
    | "sort"
    | "genreMode"
    | "tagMode";
  /** Optional value for multi-value keys */
  value?: string;
};

/** Build removable chips from criteria (URL-synced state). */
export function criteriaToChips(c: FilterCriteria): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];
  if (c.search) chips.push({ id: "search", key: "search", label: `Search: ${c.search}` });
  if (c.title) chips.push({ id: "title", key: "title", label: `Title: ${c.title}` });
  if (c.developer) chips.push({ id: "developer", key: "developer", label: `Dev: ${c.developer}` });
  if (c.publisher) chips.push({ id: "publisher", key: "publisher", label: `Pub: ${c.publisher}` });
  if (c.studio) chips.push({ id: "studio", key: "studio", label: `Studio: ${c.studio}` });
  if (c.engine) chips.push({ id: "engine", key: "engine", label: `Engine: ${c.engine}` });
  if (c.platform) chips.push({ id: "platform", key: "platform", label: `Platform: ${c.platform}` });
  for (const g of c.includeGenres || []) {
    chips.push({ id: `genre:${g}`, key: "genre", value: g, label: `Genre: ${g}` });
  }
  if (c.genreMode === "and" && (c.includeGenres?.length || 0) > 1) {
    chips.push({ id: "genreMode", key: "genreMode", label: "Genre: AND" });
  }
  for (const t of c.includeTags || []) {
    chips.push({ id: `tag:${t}`, key: "tag", value: t, label: `Tag: ${t}` });
  }
  if (c.tagMode === "or" && (c.includeTags?.length || 0) > 1) {
    chips.push({ id: "tagMode", key: "tagMode", label: "Tags: OR" });
  }
  for (const e of c.exclude || []) {
    chips.push({ id: `exclude:${e}`, key: "exclude", value: e, label: `Not: ${e}` });
  }
  if (c.releaseYearMin != null) {
    chips.push({ id: "yearMin", key: "yearMin", label: `Year ≥ ${c.releaseYearMin}` });
  }
  if (c.releaseYearMax != null) {
    chips.push({ id: "yearMax", key: "yearMax", label: `Year ≤ ${c.releaseYearMax}` });
  }
  if (c.status?.length) {
    chips.push({ id: "status", key: "status", label: `Status: ${c.status.join(", ")}` });
  }
  if (c.ratingMin != null) {
    chips.push({ id: "ratingMin", key: "ratingMin", label: `Rating ≥ ${c.ratingMin}` });
  }
  if (c.ratingMax != null) {
    chips.push({ id: "ratingMax", key: "ratingMax", label: `Rating ≤ ${c.ratingMax}` });
  }
  if (c.businessModels?.length) {
    chips.push({
      id: "business",
      key: "business",
      label: `Business: ${c.businessModels.join(", ")}`,
    });
  }
  if (c.preset) {
    chips.push({ id: "preset", key: "preset", label: `Preset: ${c.preset}` });
  }
  const sort = normalizeSortMode(c.sort);
  if (sort !== "name-asc" && sort !== "relevance") {
    chips.push({ id: "sort", key: "sort", label: `Sort: ${sort}` });
  }
  return chips;
}

/** Remove one chip from criteria. */
export function removeChipFromCriteria(
  c: FilterCriteria,
  chip: ActiveFilterChip,
): FilterCriteria {
  const next = { ...c };
  switch (chip.key) {
    case "search":
      delete next.search;
      break;
    case "title":
      delete next.title;
      break;
    case "developer":
      delete next.developer;
      break;
    case "publisher":
      delete next.publisher;
      break;
    case "studio":
      delete next.studio;
      break;
    case "engine":
      delete next.engine;
      break;
    case "platform":
      delete next.platform;
      break;
    case "genre":
      next.includeGenres = (next.includeGenres || []).filter((g) => g !== chip.value);
      if (!next.includeGenres.length) delete next.includeGenres;
      break;
    case "tag":
      next.includeTags = (next.includeTags || []).filter((g) => g !== chip.value);
      if (!next.includeTags.length) delete next.includeTags;
      break;
    case "exclude":
      next.exclude = (next.exclude || []).filter((g) => g !== chip.value);
      if (!next.exclude.length) delete next.exclude;
      break;
    case "yearMin":
      delete next.releaseYearMin;
      break;
    case "yearMax":
      delete next.releaseYearMax;
      break;
    case "status":
      delete next.status;
      break;
    case "ratingMin":
      delete next.ratingMin;
      break;
    case "ratingMax":
      delete next.ratingMax;
      break;
    case "business":
      delete next.businessModels;
      break;
    case "preset":
      delete next.preset;
      break;
    case "sort":
      next.sort = "name-asc";
      break;
    case "genreMode":
      next.genreMode = "or";
      break;
    case "tagMode":
      next.tagMode = "and";
      break;
  }
  return next;
}

export function clearAllCriteria(): FilterCriteria {
  return { sort: "name-asc" };
}
