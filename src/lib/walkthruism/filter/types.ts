import type { SortMode } from "./sort";
/** Advanced filter criteria — URL-serializable */

export type BooleanMode = "and" | "or";

export type FilterCriteria = {
  search?: string;
  title?: string;
  developer?: string;
  publisher?: string;
  studio?: string;

  engine?: string;
  platform?: string;
  platformIds?: string[];
  operatingSystem?: string;
  architecture?: string;
  renderingTechnology?: string;
  multiplayerArchitecture?: string;

  /**
   * Genre terms. Mode defaults to "or" (genre=rpg,action → RPG OR Action).
   * Use genreMode: "and" when every listed genre is required.
   */
  includeGenres?: string[];
  genreMode?: BooleanMode;
  /** @deprecated use includeGenres + genreMode */
  genre?: string;
  excludeGenres?: string[];

  /**
   * Tags. Mode defaults to "and" (tag=open-world,exploration → AND).
   */
  includeTags?: string[];
  tagMode?: BooleanMode;
  excludeTags?: string[];

  /** Unified exclude list (genres, tags, status labels, business) — NOT */
  exclude?: string[];

  releaseYearMin?: number;
  releaseYearMax?: number;
  releaseDateFrom?: string;
  releaseDateTo?: string;
  updatedSince?: string;
  status?: Array<"released" | "early-access" | "upcoming" | "cancelled" | "discontinued">;

  ratingMin?: number;
  ratingMax?: number;
  ratingSource?: string;
  ratingVoteMin?: number;
  ratingScale?: number;

  businessModels?: string[];
  contentDescriptors?: string[];
  excludeContentDescriptors?: string[];

  sort?: SortMode | "title" | "year" | "rating" | "updated";
  /** Active preset id (optional, also in URL) */
  preset?: string;
};

export type FilterableGame = {
  id: string;
  slug: string;
  title: string;
  alternativeTitles?: string[];
  developers: string[];
  publishers: string[];
  studios: string[];
  engines: string[];
  genres: string[];
  tags: string[];
  platforms: string[];
  languages: string[];
  regions: string[];
  description?: string;
  releaseYear?: number | null;
  releaseDate?: string;
  updatedAt?: string;
  status: string;
  ratingScore?: number | null;
  ratingSource?: string;
  ratingScale?: number;
  ratingVoteCount?: number;
  operatingSystems?: string[];
  architectures?: string[];
  renderingTechnologies?: string[];
  multiplayerArchitectures?: string[];
  businessModels?: string[];
  contentDescriptors?: string[];
  haystack?: string;
  contentVisibility?: "safe" | "mature" | "adult";
};
