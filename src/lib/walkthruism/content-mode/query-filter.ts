/**
 * Content-mode filtering at the data/query layer.
 * Never rely on CSS to hide adult rows.
 */
import type { ContentMode, ContentVisibility } from "./types";
import { isVisibilityAllowed, resolveGameVisibility } from "./visibility";
import classification from "@/data/walkthruism/taxonomy/content-classification.json";

export type ContentModeQueryable = {
  contentVisibility?: ContentVisibility | string;
  tags?: string[];
  genres?: string[];
  contentDescriptors?: string[];
  adultContent?: {
    hasSexualContent?: boolean;
    hasAdultThemes?: boolean;
  };
};

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/[_-]+/g, " ");
}

const adultOnly = new Set((classification.adultOnly || []).map(norm));
const sexualTags = new Set((classification.explicitSexualTags || []).map(norm));
const matureLabels = new Set((classification.mature || []).map(norm));

function labelBag(g: ContentModeQueryable): string[] {
  return [
    ...(g.tags || []),
    ...(g.genres || []),
    ...(g.contentDescriptors || []),
  ].map(norm);
}

/** True if game carries adult-only / pornographic / explicit sexual classification */
export function hasAdultOnlyClassification(g: ContentModeQueryable): boolean {
  if (g.contentVisibility === "adult") return true;
  if (g.adultContent?.hasSexualContent) return true;
  const bag = labelBag(g);
  return bag.some((t) => adultOnly.has(t) || sexualTags.has(t));
}

export function hasMatureClassification(g: ContentModeQueryable): boolean {
  if (g.contentVisibility === "mature") return true;
  if (g.adultContent?.hasAdultThemes) return true;
  const bag = labelBag(g);
  return bag.some((t) => matureLabels.has(t));
}

/**
 * Query-layer predicate for one row under the active content mode.
 *
 * Safe  → exclude adult-only, explicit sexual, pornographic, and taxonomy adult categories
 * Mature → allow mature taxonomy; still exclude adult-only / explicit sexual / pornographic
 * Adult  → allow all classifications (caller must only pass Adult after age gate)
 */
export function passesContentMode(g: ContentModeQueryable, mode: ContentMode): boolean {
  const visibility = resolveGameVisibility({
    contentVisibility: g.contentVisibility,
    adultContent: g.adultContent,
    contentDescriptors: g.contentDescriptors || g.tags,
  });

  if (mode === "safe") {
    if (!isVisibilityAllowed(visibility, "safe")) return false;
    if (hasAdultOnlyClassification(g)) return false;
    if (hasMatureClassification(g)) return false;
    return true;
  }

  if (mode === "mature") {
    // Mature taxonomy OK; adult-only / explicit sexual still blocked
    if (hasAdultOnlyClassification(g)) return false;
    if (visibility === "adult") return false;
    return isVisibilityAllowed(visibility === "adult" ? "mature" : visibility, "mature") ||
      visibility === "safe" ||
      visibility === "mature";
  }

  // adult mode — age gate already enforced by preference storage
  return isVisibilityAllowed(visibility, "adult");
}

/** Filter array at query layer (returns new array). */
export function applyContentModeFilter<T extends ContentModeQueryable>(
  rows: T[],
  mode: ContentMode,
): T[] {
  return rows.filter((g) => passesContentMode(g, mode));
}
