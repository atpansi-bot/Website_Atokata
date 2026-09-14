import { z } from "zod";

export const orgRoleSchema = z.enum(["developer", "publisher", "studio"]);
export type OrgRole = z.infer<typeof orgRoleSchema>;

export const orgSchema = z.object({
  id: z.string().min(1).max(64),
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(160),
  role: orgRoleSchema,
  country: z.string().nullable().optional(),
  founded: z.union([z.string(), z.number()]).nullable().optional(),
  website: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  aliases: z.array(z.string()).default([]),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type Org = z.infer<typeof orgSchema>;

export type OrgWithGames = Org & {
  gameSlugs: string[];
  gameCount: number;
};
