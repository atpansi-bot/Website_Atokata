import { z } from "zod";

export const platformSchema = z.object({
  id: z.string().min(1).max(64),
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(120),
  family: z.string().default("other"),
  manufacturer: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  aliases: z.array(z.string()).default([]),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type Platform = z.infer<typeof platformSchema>;

export type PlatformWithGames = Platform & {
  gameSlugs: string[];
  gameCount: number;
};
