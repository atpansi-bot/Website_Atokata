import { z } from "zod";

/**
 * Monster / Boss archive — only for games with hasEnemies / hasBosses.
 * Multi-phase bosses store real per-phase rows, not a single HP blob.
 */

export const ResistanceMapSchema = z.record(z.string(), z.number());

export const MonsterPhaseSchema = z.object({
  id: z.string().min(1),
  index: z.number().int().min(1),
  name: z.string().optional(),
  hp: z.number().optional(),
  defenses: z.record(z.string(), z.number()).optional(),
  resistances: ResistanceMapSchema.optional(),
  weaknesses: z.array(z.string()).optional(),
  mechanics: z.array(z.string()).optional(),
  stagger: z
    .object({
      threshold: z.number().optional(),
      window: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
  parry: z.string().optional(),
  dodge: z.string().optional(),
  behavior: z.string().optional(),
  attributes: z.record(z.string(), z.unknown()).optional(),
});

export type MonsterPhase = z.infer<typeof MonsterPhaseSchema>;

export const MonsterDropSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  rate: z.union([z.number(), z.string()]).optional(),
  quantity: z.string().optional(),
  phaseIndex: z.number().int().optional(),
});

export const MonsterSchema = z.object({
  id: z.string().min(1),
  gameId: z.string().min(1),
  gameSlug: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),

  type: z.string().optional(), // enemy | elite | boss | miniboss | …
  category: z.string().optional(),

  /** Aggregate / phase-1 defaults when single-phase */
  hp: z.number().optional(),
  defenses: z.record(z.string(), z.number()).optional(),
  resistances: ResistanceMapSchema.optional(),
  weaknesses: z.array(z.string()).optional(),
  mechanics: z.array(z.string()).optional(),
  stagger: z
    .object({
      threshold: z.number().optional(),
      window: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
  parry: z.string().optional(),
  dodge: z.string().optional(),

  drops: z.array(MonsterDropSchema).optional(),

  /** Multi-phase: Phase 1, 2, 3… — each with its own data */
  phases: z.array(MonsterPhaseSchema).optional(),

  summary: z.string().optional(),
  extensions: z.record(z.string(), z.unknown()).optional(),
  updatedAt: z.string().optional(),
});

export type Monster = z.infer<typeof MonsterSchema>;

export const MonsterDatabaseSchema = z.object({
  meta: z.object({
    generatedAt: z.string(),
    count: z.number(),
  }),
  monsters: z.array(MonsterSchema),
  byGame: z.record(z.string(), z.array(z.string())),
});
export type MonsterDatabase = z.infer<typeof MonsterDatabaseSchema>;
