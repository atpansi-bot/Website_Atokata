import { helpCategories } from "../../data/help.ts";

export type HelpCategoryFilter = "all" | (typeof helpCategories)[number]["id"];
export type HelpSearchParams = {
  q?: string;
  category?: HelpCategoryFilter;
};

export const HELP_SEARCH_MAX_LENGTH = 120;

/** Bound and normalize URL search input before it reaches the article filter. */
export function normalizeHelpQuery(value: string): string {
  return value.trim().slice(0, HELP_SEARCH_MAX_LENGTH);
}

/** Keep shared help-search URLs small, typed, and resilient to unknown params. */
export function validateHelpSearchParams(
  search: Record<string, unknown>,
): HelpSearchParams {
  const query = typeof search.q === "string" ? normalizeHelpQuery(search.q) : "";
  const requestedCategory = search.category;
  const category = helpCategories.some((item) => item.id === requestedCategory)
    ? (requestedCategory as HelpCategoryFilter)
    : "all";

  return {
    ...(query ? { q: query } : {}),
    ...(category !== "all" ? { category } : {}),
  };
}
