import { z } from "zod";
import { UNIVERSAL_ENTITY_KINDS } from "./entity-kinds";

export const EntityKindSchema = z.enum(
  UNIVERSAL_ENTITY_KINDS as unknown as [string, ...string[]],
);

/**
 * Sparse universal entity — only fields that apply are present.
 * Never assume character/weapon/element for every game.
 */
export const UniversalEntitySchema = z.object({
  id: z.string().min(1),
  kind: EntityKindSchema,
  gameId: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  summary: z.string().optional(),
  /** Free-form attributes for that entity kind only */
  attributes: z.record(z.string(), z.unknown()).optional(),
  /** Links to other entity ids (same or other kinds) */
  relations: z
    .array(
      z.object({
        kind: z.string(),
        targetId: z.string(),
        label: z.string().optional(),
      }),
    )
    .optional(),
  tags: z.array(z.string()).optional(),
  updatedAt: z.string().optional(),
});
export type UniversalEntity = z.infer<typeof UniversalEntitySchema>;

/** Which entity kinds a game module enables */
export const GameModuleSchema = z.object({
  gameId: z.string(),
  gameSlug: z.string(),
  /** Activated subset — empty means core game record only */
  enabledKinds: z.array(EntityKindSchema).default([]),
  label: z.string().optional(),
  notes: z.string().optional(),
});
export type GameModule = z.infer<typeof GameModuleSchema>;

export const UniversalDatabaseSchema = z.object({
  meta: z.object({
    generatedAt: z.string(),
    identity: z.string(),
  }),
  modules: z.array(GameModuleSchema),
  entities: z.array(UniversalEntitySchema),
});
export type UniversalDatabase = z.infer<typeof UniversalDatabaseSchema>;
