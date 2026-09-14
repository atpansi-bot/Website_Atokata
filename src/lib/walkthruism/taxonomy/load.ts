import { TAXONOMY_DIMENSIONS } from "./dimensions";
import {
  taxonomyBundleSchema,
  taxonomyTermSchema,
  type TaxonomyBundle,
  type TaxonomyDimension,
  type TaxonomyDimensionId,
  type TaxonomyTerm,
} from "./schema";

import genres from "@/data/walkthruism/taxonomy/genres.json";
import subgenres from "@/data/walkthruism/taxonomy/subgenres.json";
import tags from "@/data/walkthruism/taxonomy/tags.json";
import features from "@/data/walkthruism/taxonomy/features.json";
import platforms from "@/data/walkthruism/taxonomy/platforms.json";
import businessModels from "@/data/walkthruism/taxonomy/business-models.json";
import perspective from "@/data/walkthruism/taxonomy/perspective.json";
import camera from "@/data/walkthruism/taxonomy/camera.json";
import input from "@/data/walkthruism/taxonomy/input.json";
import modes from "@/data/walkthruism/taxonomy/modes.json";
import audience from "@/data/walkthruism/taxonomy/audience.json";
import content from "@/data/walkthruism/taxonomy/content-descriptors.json";
import technology from "@/data/walkthruism/taxonomy/technology.json";
import engines from "@/data/walkthruism/taxonomy/engines.json";
import releaseStatus from "@/data/walkthruism/taxonomy/release-status.json";

const RAW: Record<TaxonomyDimensionId, unknown> = {
  genre: genres,
  subgenre: subgenres,
  tags,
  features,
  platforms,
  "business-model": businessModels,
  perspective,
  camera,
  input,
  mode: modes,
  audience,
  content,
  technology,
  engine: engines,
  "release-status": releaseStatus,
};

function parseTerms(raw: unknown): TaxonomyTerm[] {
  if (!Array.isArray(raw)) return [];
  const out: TaxonomyTerm[] = [];
  for (const row of raw) {
    const parsed = taxonomyTermSchema.safeParse(normalizeRow(row));
    if (parsed.success) out.push(parsed.data);
  }
  return out;
}

function normalizeRow(row: unknown): unknown {
  if (!row || typeof row !== "object") return row;
  const r = row as Record<string, unknown>;
  const id = String(r.id ?? r.slug ?? "");
  const slug = String(r.slug ?? r.id ?? "");
  const name = String(r.name ?? id);
  return {
    id,
    slug,
    name,
    description: r.description ? String(r.description) : undefined,
    parentId: r.parentId ? String(r.parentId) : undefined,
    aliases: Array.isArray(r.aliases) ? r.aliases.map(String) : undefined,
    sortOrder: typeof r.sortOrder === "number" ? r.sortOrder : undefined,
    meta:
      r.meta && typeof r.meta === "object"
        ? (r.meta as Record<string, unknown>)
        : r.family
          ? { family: r.family }
          : undefined,
  };
}

let cached: TaxonomyBundle | null = null;

/** Build validated taxonomy bundle (build-time / module load). */
export function getTaxonomyBundle(): TaxonomyBundle {
  if (cached) return cached;
  const dimensions: TaxonomyDimension[] = TAXONOMY_DIMENSIONS.map((meta) => ({
    id: meta.id,
    name: meta.name,
    description: meta.description,
    hierarchical: meta.hierarchical,
    terms: parseTerms(RAW[meta.id]),
  }));
  const bundle = taxonomyBundleSchema.parse({
    version: "1",
    generatedAt: new Date().toISOString(),
    dimensions,
  });
  cached = bundle;
  return bundle;
}

export function getDimension(id: TaxonomyDimensionId): TaxonomyDimension | undefined {
  return getTaxonomyBundle().dimensions.find((d) => d.id === id);
}

export function listTerms(id: TaxonomyDimensionId): TaxonomyTerm[] {
  return getDimension(id)?.terms ?? [];
}

export function getTerm(dimensionId: TaxonomyDimensionId, termId: string): TaxonomyTerm | undefined {
  return listTerms(dimensionId).find((t) => t.id === termId || t.slug === termId);
}

export function childrenOf(dimensionId: TaxonomyDimensionId, parentId: string): TaxonomyTerm[] {
  return listTerms(dimensionId).filter((t) => t.parentId === parentId);
}

/** Resolve genre-like labels used on game records to taxonomy ids when possible. */
export function resolveGenreIds(labels: string[]): string[] {
  const terms = listTerms("genre");
  const byName = new Map(terms.map((t) => [t.name.toLowerCase(), t.id]));
  const byId = new Map(terms.map((t) => [t.id, t.id]));
  const bySlug = new Map(terms.map((t) => [t.slug, t.id]));
  const out: string[] = [];
  for (const label of labels) {
    const key = label.trim().toLowerCase();
    const id = byId.get(key) || bySlug.get(key) || byName.get(key);
    if (id) out.push(id);
  }
  return out;
}
