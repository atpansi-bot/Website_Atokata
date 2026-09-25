import { z } from "zod";

/**
 * Stage / Map database — only for games with hasStages / hasMaps / hasLocations.
 * Fields are sparse: not every stage has waves or unlock conditions.
 */

export const StageWaveSchema = z.object({
  index: z.number().int().min(1),
  name: z.string().optional(),
  enemyIds: z.array(z.string()).optional(),
  enemyNames: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

export const StageRewardSchema = z.object({
  name: z.string(),
  quantity: z.union([z.number(), z.string()]).optional(),
  rate: z.union([z.number(), z.string()]).optional(),
  firstClear: z.boolean().optional(),
});

export const StageSchema = z.object({
  id: z.string().min(1),
  gameId: z.string().min(1),
  gameSlug: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),

  kind: z.enum(["stage", "map", "region", "dungeon", "domain", "other"]).optional(),
  region: z.string().optional(),
  map: z.string().optional(),
  difficulty: z.string().optional(),
  recommendedLevel: z.union([z.number(), z.string()]).optional(),

  summary: z.string().optional(),
  objectives: z.array(z.string()).optional(),
  mechanics: z.array(z.string()).optional(),

  enemyIds: z.array(z.string()).optional(),
  enemyNames: z.array(z.string()).optional(),
  waves: z.array(StageWaveSchema).optional(),

  rewards: z.array(StageRewardSchema).optional(),
  drops: z.array(StageRewardSchema).optional(),

  unlockConditions: z.array(z.string()).optional(),
  relatedGuideSlugs: z.array(z.string()).optional(),

  extensions: z.record(z.string(), z.unknown()).optional(),
  updatedAt: z.string().optional(),
});

export type Stage = z.infer<typeof StageSchema>;

export const StageDatabaseSchema = z.object({
  meta: z.object({
    generatedAt: z.string(),
    count: z.number(),
  }),
  stages: z.array(StageSchema),
  byGame: z.record(z.string(), z.array(z.string())),
});
export type StageDatabase = z.infer<typeof StageDatabaseSchema>;
