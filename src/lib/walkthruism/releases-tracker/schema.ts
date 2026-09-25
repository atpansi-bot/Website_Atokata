import { z } from "zod";

/**
 * Universal Release Tracker — one schema for gacha and non-gacha calendars.
 * Gacha fields (banner, phase, rerun) are optional; non-gacha uses kind + window only.
 */

export const ReleaseKindSchema = z.enum([
  // universal / non-gacha
  "release",
  "early-access",
  "beta",
  "expansion",
  "dlc",
  "season",
  "patch",
  "event",
  "update",
  // gacha-oriented (optional)
  "banner",
  "phase",
  "rerun",
  "other",
]);

export type ReleaseKind = z.infer<typeof ReleaseKindSchema>;

export const ReleaseEntrySchema = z.object({
  id: z.string().min(1),
  gameId: z.string().min(1),
  gameSlug: z.string().min(1),
  slug: z.string().min(1),

  kind: ReleaseKindSchema,
  title: z.string().min(1),
  summary: z.string().optional(),

  /** ISO date or datetime */
  start: z.string().optional(),
  end: z.string().optional(),

  /** Version label when relevant (patch / gacha version line) */
  version: z.string().optional(),

  /** Gacha-only sparse fields */
  phase: z.union([z.number(), z.string()]).optional(),
  banner: z.string().optional(),
  characterSlugs: z.array(z.string()).optional(),
  weaponSlugs: z.array(z.string()).optional(),
  isRerun: z.boolean().optional(),
  rerunOfId: z.string().optional(),

  /** Non-gacha helpers */
  seasonLabel: z.string().optional(),
  platformIds: z.array(z.string()).optional(),

  status: z.enum(["scheduled", "live", "ended", "cancelled"]).optional(),
  sources: z
    .array(z.object({ label: z.string(), href: z.string().optional() }))
    .optional(),
  extensions: z.record(z.string(), z.unknown()).optional(),
});

export type ReleaseEntry = z.infer<typeof ReleaseEntrySchema>;

export const ReleaseTrackerDatabaseSchema = z.object({
  meta: z.object({
    generatedAt: z.string(),
    count: z.number(),
  }),
  releases: z.array(ReleaseEntrySchema),
  byGame: z.record(z.string(), z.array(z.string())),
});
export type ReleaseTrackerDatabase = z.infer<typeof ReleaseTrackerDatabaseSchema>;
