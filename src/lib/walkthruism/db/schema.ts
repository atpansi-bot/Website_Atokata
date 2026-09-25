import { z } from "zod";

/** Shared slug id pattern */
export const EntityId = z.string().min(1).max(120);

export const GameStatusSchema = z.enum([
  "released",
  "early-access",
  "upcoming",
  "cancelled",
  "discontinued",
]);
export type GameStatus = z.infer<typeof GameStatusSchema>;

export const AgeRatingSchema = z.object({
  system: z.string(), // ESRB, PEGI, CERO, …
  code: z.string(), // E, T, M, 12, 18, …
  descriptors: z.array(z.string()).optional(),
  region: z.string().optional(),
});
export type AgeRating = z.infer<typeof AgeRatingSchema>;

export const AdultContentMetadataSchema = z.object({
  hasAdultThemes: z.boolean().optional(),
  hasSexualContent: z.boolean().optional(),
  hasViolence: z.boolean().optional(),
  notes: z.string().optional(),
});
export type AdultContentMetadata = z.infer<typeof AdultContentMetadataSchema>;

export const RatingSchema = z.object({
  source: z.string(),
  score: z.number(),
  scale: z.number(),
  voteCount: z.number().int().optional(),
});
export type Rating = z.infer<typeof RatingSchema>;

/**
 * Core Game — relational IDs only for multi-valued facets.
 * No assumed universal systems (elements, gacha, stamina, …).
 */
export const GameSchema = z.object({
  id: EntityId,
  slug: EntityId,
  title: z.string().min(1),

  alternativeTitles: z.array(z.string()).optional(),

  developerIds: z.array(EntityId).default([]),
  publisherIds: z.array(EntityId).default([]),
  studioIds: z.array(EntityId).optional(),
  engineIds: z.array(EntityId).optional(),
  franchiseId: EntityId.optional(),
  seriesId: EntityId.optional(),

  genreIds: z.array(EntityId).default([]),
  tagIds: z.array(EntityId).default([]),
  modeIds: z.array(EntityId).optional(),
  platformIds: z.array(EntityId).default([]),

  regionIds: z.array(EntityId).optional(),
  languageIds: z.array(EntityId).optional(),

  releaseDate: z.string().optional(), // ISO date when known
  releaseYear: z.number().int().optional(),
  updatedAt: z.string().optional(),

  status: GameStatusSchema.default("released"),

  multiplayer: z.boolean().optional(),
  singleplayer: z.boolean().optional(),
  coop: z.boolean().optional(),
  competitive: z.boolean().optional(),
  online: z.boolean().optional(),
  offline: z.boolean().optional(),

  description: z.string().optional(),

  rating: RatingSchema.optional(),
  ageRatings: z.array(AgeRatingSchema).optional(),
  adultContent: AdultContentMetadataSchema.optional(),

  /** Sparse extension bag — per-game only, never required globally */
  extensions: z.record(z.string(), z.unknown()).optional(),
});
export type Game = z.infer<typeof GameSchema>;

export const PublisherSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  country: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
  description: z.string().optional(),
});
export type Publisher = z.infer<typeof PublisherSchema>;

export const DeveloperSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  country: z.string().optional(),
  website: z.string().optional(),
  description: z.string().optional(),
});
export type Developer = z.infer<typeof DeveloperSchema>;

export const StudioSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  parentPublisherId: EntityId.optional(),
  description: z.string().optional(),
});
export type Studio = z.infer<typeof StudioSchema>;

export const PlatformSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  family: z.string().optional(), // console | pc | mobile | cloud
  manufacturer: z.string().optional(),
  releaseYear: z.number().int().optional(),
});
export type Platform = z.infer<typeof PlatformSchema>;

export const EngineSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  vendor: z.string().optional(),
  description: z.string().optional(),
});
export type Engine = z.infer<typeof EngineSchema>;

export const GenreSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  description: z.string().optional(),
  parentId: EntityId.optional(),
});
export type Genre = z.infer<typeof GenreSchema>;

export const TagSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  description: z.string().optional(),
});
export type Tag = z.infer<typeof TagSchema>;

export const ModeSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(), // Singleplayer, Co-op, …
  description: z.string().optional(),
});
export type Mode = z.infer<typeof ModeSchema>;

export const RegionSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  code: z.string().optional(), // JP, NA, EU, SEA
});
export type Region = z.infer<typeof RegionSchema>;

export const LanguageSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  iso639: z.string().optional(),
});
export type Language = z.infer<typeof LanguageSchema>;

export const ReleaseSchema = z.object({
  id: EntityId,
  gameId: EntityId,
  platformId: EntityId.optional(),
  regionId: EntityId.optional(),
  releaseDate: z.string().optional(),
  versionLabel: z.string().optional(),
  notes: z.string().optional(),
});
export type Release = z.infer<typeof ReleaseSchema>;

export const VersionSchema = z.object({
  id: EntityId,
  gameId: EntityId,
  label: z.string(), // 1.0, 1.2.3, Definitive Edition
  releasedAt: z.string().optional(),
  notes: z.string().optional(),
});
export type Version = z.infer<typeof VersionSchema>;


export const FranchiseSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  description: z.string().optional(),
});
export type Franchise = z.infer<typeof FranchiseSchema>;

export const SeriesSchema = z.object({
  id: EntityId,
  slug: EntityId,
  name: z.string(),
  franchiseId: EntityId.optional(),
  description: z.string().optional(),
});
export type Series = z.infer<typeof SeriesSchema>;

/** Directed optional link between games — not required for every title */
export const GameRelationKindSchema = z.enum([
  "dlc",
  "expansion",
  "sequel",
  "prequel",
  "related",
  "remaster",
  "remake",
  "spin-off",
]);
export type GameRelationKind = z.infer<typeof GameRelationKindSchema>;

export const GameRelationSchema = z.object({
  id: EntityId,
  fromGameId: EntityId,
  toGameId: EntityId,
  kind: GameRelationKindSchema,
  label: z.string().optional(),
});
export type GameRelation = z.infer<typeof GameRelationSchema>;

export const GlobalDatabaseSchema = z.object({
  meta: z.object({
    generatedAt: z.string(),
    datasetVersion: z.string(),
    identity: z.string(),
  }),
  games: z.array(GameSchema),
  publishers: z.array(PublisherSchema),
  developers: z.array(DeveloperSchema),
  studios: z.array(StudioSchema),
  platforms: z.array(PlatformSchema),
  engines: z.array(EngineSchema),
  genres: z.array(GenreSchema),
  tags: z.array(TagSchema),
  modes: z.array(ModeSchema),
  regions: z.array(RegionSchema),
  languages: z.array(LanguageSchema),
  releases: z.array(ReleaseSchema),
  versions: z.array(VersionSchema),
  franchises: z.array(FranchiseSchema).default([]),
  series: z.array(SeriesSchema).default([]),
  relations: z.array(GameRelationSchema).default([]),
});
export type GlobalDatabase = z.infer<typeof GlobalDatabaseSchema>;
