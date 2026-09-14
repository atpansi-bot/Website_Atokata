export { filterGames, applyStructuredFilters } from "./engine";
export type { FilterCriteria, FilterableGame, BooleanMode } from "./types";
export {
  FILTER_PRESETS,
  getPreset,
  applyPreset,
  listPresets,
} from "./presets";
export type { FilterPreset, FilterPresetId } from "./presets";
export {
  criteriaToSearch,
  searchToCriteria,
  validateFilterSearch,
  parseSearchParamsString,
  serializeFilterSearch,
  splitList,
} from "./url";
export type { FilterSearchParams } from "./url";
export { matchAnd, matchOr, matchNot } from "./boolean";
export {
  sortGames,
  SORT_OPTIONS,
  SORT_MODES,
  normalizeSortMode,
  isSortMode,
} from "./sort";
export type { SortMode, SortOption } from "./sort";

export { formatGamesFound, countAfterFilter } from "./count";

export {
  criteriaToChips,
  removeChipFromCriteria,
  clearAllCriteria,
} from "./chips";
export type { ActiveFilterChip } from "./chips";

export { filterGamesWithContentMode } from "./with-content-mode";

export {
  rulesToCriteria,
  criteriaToRules,
  rulesToSearchParams,
  searchParamsToRules,
  formatRulesSummary,
  newRule,
  QUERY_FIELDS,
} from "./advanced-query";
export type { QueryRule, QueryField, QueryOperator } from "./advanced-query";
