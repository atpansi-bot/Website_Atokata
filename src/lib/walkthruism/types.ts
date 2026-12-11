export type WtGenre = { id: string; name: string; description: string };
export type WtPlatform = { id: string; name: string; family: string };

/** Sparse facet: only attached when relevant to that game. */
export type WtAttribute = {
  key: string;
  label: string;
  value_type: string;
  value: string | number | boolean | null;
};

export type WtTag = { id: string; name: string; kind: string };

/**
 * Polymorphic capabilities — never assume every game has characters, weapons,
 * banners, stamina, or elemental systems. UI modules render only when true.
 */
export type WtGameCapabilities = {
  hasCharacters: boolean;
  hasWeapons: boolean;
  hasItems: boolean;
  hasEnemies: boolean;
  hasBosses: boolean;
  hasStages: boolean;
  hasMaps: boolean;
  hasLocations: boolean;
  hasAbilities: boolean;
  hasClasses: boolean;
  hasFactions: boolean;
  hasQuests: boolean;
  hasGuides: boolean;
  hasBuilds: boolean;
  hasTeams: boolean;
  hasAchievements: boolean;
  hasCollectibles: boolean;
  hasMaterials: boolean;
  hasCrafting: boolean;
  hasCurrency: boolean;
  hasElements: boolean;
  hasBanners: boolean;
  hasEvents: boolean;
  hasVersions: boolean;
  hasPatches: boolean;
  hasNews: boolean;
  hasDlc: boolean;
  hasExpansions: boolean;
  hasDamageCalculator: boolean;
  hasVehicles: boolean;
  hasTracks: boolean;
  hasLiveries: boolean;
  hasChampionships: boolean;
  hasDeck: boolean;
  hasSkills: boolean;
  hasEquipment: boolean;
  hasDungeons: boolean;
};

export type WtGameListItem = {
  id: string;
  slug: string;
  title: string;
  release_year: number;
  developer: string;
  publisher: string;
  summary: string;
  metacritic: number | null;
  series_id: string | null;
  genres: string[];
  platforms: string[];
  status?: "released" | "early-access" | "upcoming" | "cancelled" | "discontinued";
  contentVisibility?: "safe" | "mature" | "adult";
  capabilities?: WtGameCapabilities;
};

export type WtGameDetail = WtGameListItem & {
  genreRows: WtGenre[];
  platformRows: WtPlatform[];
  guides: { slug: string; title: string; summary: string; difficulty: string; content_kind?: string }[];
  attributes: WtAttribute[];
  tags: WtTag[];
};

export type WtGuideSection = {
  position: number;
  heading: string;
  body: string;
};

export type WtGuideSource = {
  label: string;
  href?: string;
  note?: string;
};

export type WtGuideDetail = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: string;
  content_kind: string;
  category?: string;
  tags: string[];
  updated_at: string;
  game: { slug: string; title: string };
  sections: WtGuideSection[];
  relatedGames: { slug: string; title?: string }[];
  relatedCharacters: { slug: string; name?: string }[];
  relatedBosses: { slug: string; name?: string }[];
  relatedStages: { slug: string; name?: string }[];
  relatedWeapons: { slug: string; name?: string }[];
  sources: WtGuideSource[];
};

export type WtSearchFilters = {
  q?: string;
  genre?: string;
  platform?: string;
  yearMin?: number;
  yearMax?: number;
  sort?: "title" | "year" | "metacritic";
};

export interface WtFreshnessInfo {
  generatedAt?: string;
  sourceUpdatedAt?: string | null;
  datasetVersion?: string;
  freshness?: "live" | "snapshot-fallback" | "stale" | "unavailable";
  isSnapshotFallback?: boolean;
  snapshotTimestamp?: string | null;
  sourceStatus?: string;
  warning?: string | null;
  primarySource?: string;
  ingestionSource?: string;
  itemCounts?: {
    games?: number;
    guides?: number;
    genres?: number;
    platforms?: number;
    characters?: number;
  };
}

export interface WtStats extends WtFreshnessInfo {
  games: number;
  guides: number;
  genres: number;
  platforms: number;
  identity?: string;
  pipeline?: string;
  dataQuality?: {
    requiredFields: string[];
    games: {
      total: number;
      completeRecords: number;
      incompleteRecords: number;
      completePercent: number;
      fieldCoverage: Record<string, { present: number; missing: number; percent: number }>;
    };
    optionalFields: {
      releaseDate: { available: number; unavailable: number; unavailableSlugs: string[]; note: string };
      engine: { available: number; unavailable: number; unavailableSlugs: string[] };
      tags: { available: number; unavailable: number; unavailableSlugs: string[] };
      description: { available: number; unavailable: number; unavailableSlugs: string[]; note: string };
      alternativeTitles: { available: number; unavailable: number; unavailableSlugs: string[] };
      officialWebsite: { available: number; unavailable: number; unavailableSlugs: string[] };
      metacritic: { available: number; unavailable: number; unavailableSlugs: string[]; note: string };
    };
    guides: { total: number; withActionableSections: number; withReferences: number };
  };
}
