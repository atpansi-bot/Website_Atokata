import { z } from "zod";

export const gameEngineSchema = z.object({
  id: z.string().min(1).max(64),
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(160),
  developer: z.string().min(1).max(160),
  versions: z.array(z.string()).default([]),
  platforms: z.array(z.string()).default([]),
  license: z.string().nullable().optional(),
  website: z.string().url().nullable().optional().or(z.literal(null)),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type GameEngine = z.infer<typeof gameEngineSchema>;

export type GameEngineWithGames = GameEngine & {
  /** Game slugs from catalog that reference this engine */
  gameSlugs: string[];
  gameCount: number;
};
