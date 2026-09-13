import type { FilterCriteria } from "./types";

export type FilterPresetId =
  | "recently-updated"
  | "highest-rated"
  | "newest-releases"
  | "free-games"
  | "open-world"
  | "multiplayer"
  | "indie"
  | "aaa"
  | "single-player"
  | "co-op"
  | "competitive";

export type FilterPreset = {
  id: FilterPresetId;
  label: string;
  description: string;
  /** Real filter state applied by the engine — not decorative */
  criteria: FilterCriteria;
};

/**
 * Presets resolve to concrete FilterCriteria.
 * Tags/genres/business models only match when present on documents;
 * sort/rating/year always apply.
 */
export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: "recently-updated",
    label: "Recently Updated",
    description: "Urut berdasarkan updatedAt terbaru",
    criteria: { sort: "updated" },
  },
  {
    id: "highest-rated",
    label: "Highest Rated",
    description: "Rating tertinggi (Metacritic skala 100)",
    criteria: { sort: "rating", ratingMin: 1, ratingScale: 100 },
  },
  {
    id: "newest-releases",
    label: "Newest Releases",
    description: "Tahun rilis terbaru",
    criteria: { sort: "year", status: ["released", "early-access"] },
  },
  {
    id: "free-games",
    label: "Free Games",
    description: "Business model Free-to-Play",
    criteria: { businessModels: ["Free-to-Play"], sort: "title" },
  },
  {
    id: "open-world",
    label: "Open World",
    description: "Include genre Open World",
    criteria: { includeGenres: ["Open World"], sort: "rating" },
  },
  {
    id: "multiplayer",
    label: "Multiplayer",
    description: "Tag/mode Multiplayer",
    criteria: {
      includeTags: ["Multiplayer"],
      sort: "title",
    },
  },
  {
    id: "indie",
    label: "Indie",
    description: "Tag Indie",
    criteria: { includeTags: ["Indie"], sort: "year" },
  },
  {
    id: "aaa",
    label: "AAA",
    description: "Tag AAA",
    criteria: { includeTags: ["AAA"], sort: "rating" },
  },
  {
    id: "single-player",
    label: "Single Player",
    description: "Tag/mode Singleplayer",
    criteria: { includeTags: ["Singleplayer"], sort: "title" },
  },
  {
    id: "co-op",
    label: "Co-op",
    description: "Tag Co-op",
    criteria: { includeTags: ["Co-op"], sort: "title" },
  },
  {
    id: "competitive",
    label: "Competitive",
    description: "Tag Competitive",
    criteria: { includeTags: ["Competitive"], sort: "title" },
  },
];

export function getPreset(id: string): FilterPreset | undefined {
  return FILTER_PRESETS.find((p) => p.id === id);
}

/** Merge preset criteria over a base (preset wins on defined keys). */
export function applyPreset(
  base: FilterCriteria,
  presetId: string | undefined | null,
): FilterCriteria {
  if (!presetId) return base;
  const preset = getPreset(presetId);
  if (!preset) return base;
  return { ...base, ...preset.criteria };
}

export function listPresets(): FilterPreset[] {
  return FILTER_PRESETS;
}
