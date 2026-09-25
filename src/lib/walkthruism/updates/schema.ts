import { z } from "zod";

/** Version / Patch archive — sparse fields; not every patch has character banners. */

export const PatchChangeSchema = z.object({
  id: z.string().optional(),
  category: z.enum([
    "characters-added",
    "characters-changed",
    "weapons-added",
    "weapons-changed",
    "balance",
    "bugfix",
    "event",
    "system",
    "other",
  ]),
  summary: z.string(),
  entitySlug: z.string().optional(),
  entityName: z.string().optional(),
  details: z.string().optional(),
});

export const PatchSchema = z.object({
  id: z.string().min(1),
  gameId: z.string().min(1),
  gameSlug: z.string().min(1),
  slug: z.string().min(1),
  /** Display version label e.g. 5.1, 1.4.0 */
  version: z.string().min(1),
  title: z.string().optional(),
  releasedAt: z.string().optional(),
  kind: z.enum(["version", "patch", "hotfix", "event-update"]).optional(),
  summary: z.string().optional(),
  notes: z.string().optional(),
  changes: z.array(PatchChangeSchema).optional(),
  charactersAdded: z.array(z.string()).optional(),
  charactersChanged: z.array(z.string()).optional(),
  weaponsAdded: z.array(z.string()).optional(),
  balanceChanges: z.array(z.string()).optional(),
  bugFixes: z.array(z.string()).optional(),
  events: z.array(z.string()).optional(),
  sources: z
    .array(z.object({ label: z.string(), href: z.string().optional() }))
    .optional(),
  extensions: z.record(z.string(), z.unknown()).optional(),
});

export type Patch = z.infer<typeof PatchSchema>;
export type PatchChange = z.infer<typeof PatchChangeSchema>;

export const PatchDatabaseSchema = z.object({
  meta: z.object({
    generatedAt: z.string(),
    count: z.number(),
  }),
  patches: z.array(PatchSchema),
  byGame: z.record(z.string(), z.array(z.string())),
});
export type PatchDatabase = z.infer<typeof PatchDatabaseSchema>;
