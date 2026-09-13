import type { ContentMode } from "@/lib/walkthruism/content-mode";
import { applyContentModeFilter } from "@/lib/walkthruism/content-mode";
import { filterGames } from "./engine";
import type { FilterCriteria, FilterableGame } from "./types";

/**
 * Full query pipeline: structured/search filters → content-mode data filter.
 * Content mode is applied on the result set in the data layer (not CSS).
 */
export function filterGamesWithContentMode(
  games: FilterableGame[],
  criteria: FilterCriteria,
  mode: ContentMode,
): FilterableGame[] {
  const filtered = filterGames(games, criteria);
  return applyContentModeFilter(filtered, mode);
}
