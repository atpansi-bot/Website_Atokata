import { z } from "zod";

/** One term in a taxonomy dimension. Extensible — add fields without breaking readers. */
export const taxonomyTermSchema = z.object({
  id: z.string().min(1).max(64),
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(120),
  description: z.string().max(500).optional(),
  /** Parent term id within the same dimension (e.g. subgenre → genre). */
  parentId: z.string().max(64).optional(),
  aliases: z.array(z.string()).optional(),
  sortOrder: z.number().int().optional(),
  /** Free-form metadata per dimension (e.g. family for platforms). */
  meta: z.record(z.string(), z.unknown()).optional(),
});

export type TaxonomyTerm = z.infer<typeof taxonomyTermSchema>;

export const taxonomyDimensionIdSchema = z.enum([
  "genre",
  "subgenre",
  "tags",
  "features",
  "platforms",
  "business-model",
  "perspective",
  "camera",
  "input",
  "mode",
  "audience",
  "content",
  "technology",
  "engine",
  "release-status",
]);

export type TaxonomyDimensionId = z.infer<typeof taxonomyDimensionIdSchema>;

export const taxonomyDimensionSchema = z.object({
  id: taxonomyDimensionIdSchema,
  name: z.string(),
  description: z.string(),
  /** Terms may nest via parentId. */
  hierarchical: z.boolean().default(false),
  terms: z.array(taxonomyTermSchema),
});

export type TaxonomyDimension = z.infer<typeof taxonomyDimensionSchema>;

export const taxonomyBundleSchema = z.object({
  version: z.string(),
  generatedAt: z.string(),
  dimensions: z.array(taxonomyDimensionSchema),
});

export type TaxonomyBundle = z.infer<typeof taxonomyBundleSchema>;
