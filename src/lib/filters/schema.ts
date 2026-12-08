/**
 * SCHEMA-DRIVEN FILTER ENGINE
 *
 * Replaces hardcoded UI filters with a declarative schema:
 * - FilterDefinition defines the control type, options, capabilities, and bounds.
 * - Dynamic generation creates filters from actual datasets (platforms, genres, engines, developers, publishers, status, tags).
 * - Game-specific filters (element, weapon, class, rarity, role, banner, boss mechanic) are generated
 *   only when the active game's capabilities support them.
 */

import { gameModuleRegistry, type GameCapabilities } from "../walkthruism/modules/game-module.ts";

export type FilterControlKind =
  | "select"
  | "multi-select"
  | "range"
  | "text"
  | "search"
  | "boolean";

export interface FilterOption {
  label: string;
  value: string;
  count?: number;
}

export interface FilterDefinition {
  id: string;
  label: string;
  kind: FilterControlKind;
  group: "global" | "game-specific";
  options?: FilterOption[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  capabilityRequired?: keyof GameCapabilities;
  description?: string;
}

export interface FilterValues {
  [filterId: string]: string | number | boolean | string[] | undefined;
}

export interface DatasetItem {
  id?: string;
  slug?: string;
  title?: string;
  name?: string;
  platform?: string | string[];
  platforms?: string[];
  genre?: string | string[];
  genres?: string[];
  developer?: string | string[];
  developers?: string[];
  publisher?: string | string[];
  publishers?: string[];
  engine?: string | string[];
  engines?: string[];
  status?: string;
  tags?: string[];
  releaseYear?: number | null;
  ratingScore?: number | null;
  metacritic?: number | null;
  element?: string;
  weapon?: string;
  rarity?: string | number;
  class?: string;
  role?: string;
  banner?: string;
  bossMechanic?: string | string[];
  [key: string]: unknown;
}

/**
 * Dynamically extract distinct options from a collection of items.
 */
function extractDistinctOptions(items: DatasetItem[], key: string): FilterOption[] {
  const counts = new Map<string, number>();

  for (const item of items) {
    const rawVal = item[key];
    if (Array.isArray(rawVal)) {
      for (const v of rawVal) {
        if (typeof v === "string" && v.trim()) {
          const val = v.trim();
          counts.set(val, (counts.get(val) || 0) + 1);
        }
      }
    } else if (typeof rawVal === "string" && rawVal.trim()) {
      const val = rawVal.trim();
      counts.set(val, (counts.get(val) || 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([val, count]) => ({
      label: `${val} (${count})`,
      value: val,
      count,
    }));
}

/**
 * Generate complete list of FilterDefinition schemas based on the dataset and active game.
 */
export function generateFilterDefinitions(
  items: DatasetItem[],
  activeGameIdOrSlug?: string,
): FilterDefinition[] {
  const definitions: FilterDefinition[] = [];

  // ——— 1. UNIVERSAL GLOBAL FILTERS ———

  // Search
  definitions.push({
    id: "search",
    label: "Pencarian",
    kind: "search",
    group: "global",
    placeholder: "Cari nama, judul, pengembang…",
  });

  // Platform
  const platformOpts = extractDistinctOptions(items, "platforms").length
    ? extractDistinctOptions(items, "platforms")
    : extractDistinctOptions(items, "platform");
  if (platformOpts.length > 0) {
    definitions.push({
      id: "platform",
      label: "Platform",
      kind: "select",
      group: "global",
      options: platformOpts,
    });
  }

  // Genre
  const genreOpts = extractDistinctOptions(items, "genres").length
    ? extractDistinctOptions(items, "genres")
    : extractDistinctOptions(items, "genre");
  if (genreOpts.length > 0) {
    definitions.push({
      id: "genre",
      label: "Genre",
      kind: "select",
      group: "global",
      options: genreOpts,
    });
  }

  // Developer
  const devOpts = extractDistinctOptions(items, "developers").length
    ? extractDistinctOptions(items, "developers")
    : extractDistinctOptions(items, "developer");
  if (devOpts.length > 0) {
    definitions.push({
      id: "developer",
      label: "Developer",
      kind: "select",
      group: "global",
      options: devOpts,
    });
  }

  // Publisher
  const pubOpts = extractDistinctOptions(items, "publishers").length
    ? extractDistinctOptions(items, "publishers")
    : extractDistinctOptions(items, "publisher");
  if (pubOpts.length > 0) {
    definitions.push({
      id: "publisher",
      label: "Publisher",
      kind: "select",
      group: "global",
      options: pubOpts,
    });
  }

  // Engine
  const engineOpts = extractDistinctOptions(items, "engines").length
    ? extractDistinctOptions(items, "engines")
    : extractDistinctOptions(items, "engine");
  if (engineOpts.length > 0) {
    definitions.push({
      id: "engine",
      label: "Game Engine",
      kind: "select",
      group: "global",
      options: engineOpts,
    });
  }

  // Status
  const statusOpts = extractDistinctOptions(items, "status");
  if (statusOpts.length > 0) {
    definitions.push({
      id: "status",
      label: "Status Rilis",
      kind: "select",
      group: "global",
      options: statusOpts,
    });
  }

  // Tags
  const tagOpts = extractDistinctOptions(items, "tags");
  if (tagOpts.length > 0) {
    definitions.push({
      id: "tag",
      label: "Tag Tematik",
      kind: "select",
      group: "global",
      options: tagOpts.slice(0, 20),
    });
  }

  // Rating Min
  definitions.push({
    id: "ratingMin",
    label: "Rating Minimum",
    kind: "range",
    group: "global",
    min: 0,
    max: 100,
    step: 5,
    description: "Skor agregat 0–100",
  });

  // ——— 2. GAME-SPECIFIC FILTERS (HANYA DITAMPILKAN JIKA DIDUKUNG) ———
  if (activeGameIdOrSlug) {
    const mod = gameModuleRegistry.get(activeGameIdOrSlug);
    if (mod && mod.filters) {
      for (const modFilter of mod.filters) {
        // Only include if capabilities support it
        if (!modFilter.capabilityRequired || Boolean(mod.capabilities[modFilter.capabilityRequired])) {
          definitions.push({
            id: modFilter.id,
            label: modFilter.label,
            kind: modFilter.kind as FilterControlKind,
            group: "game-specific",
            options: modFilter.options?.map((o) => ({ label: o.label, value: o.value })),
            min: modFilter.min,
            max: modFilter.max,
            capabilityRequired: modFilter.capabilityRequired,
            description: `Filter khusus ${mod.title || mod.gameId}`,
          });
        }
      }
    }
  }

  return definitions;
}

/**
 * Filter items against dynamic schema values.
 */
export function applyFilterDefinitions<T extends DatasetItem>(
  items: T[],
  values: FilterValues,
  definitions: FilterDefinition[],
): T[] {
  return items.filter((item) => {
    for (const def of definitions) {
      const val = values[def.id];
      if (val === undefined || val === "" || val === null) continue;

      if (def.id === "search" && typeof val === "string") {
        const query = val.toLowerCase().trim();
        const titleMatch = (item.title || item.name || "").toLowerCase().includes(query);
        const descMatch = String(item.description || item.summary || "").toLowerCase().includes(query);
        const devMatch = Array.isArray(item.developers)
          ? item.developers.some((d) => d.toLowerCase().includes(query))
          : typeof item.developer === "string" && item.developer.toLowerCase().includes(query);
        if (!titleMatch && !descMatch && !devMatch) return false;
        continue;
      }

      if (def.id === "ratingMin" && typeof val === "number" && val > 0) {
        const itemScore = item.ratingScore ?? item.metacritic ?? 0;
        if (itemScore < val) return false;
        continue;
      }

      // Check array or single value matches for select / multi-select
      const itemFieldVal = item[def.id];
      if (Array.isArray(itemFieldVal)) {
        if (!itemFieldVal.includes(String(val))) return false;
      } else if (itemFieldVal !== undefined && itemFieldVal !== null) {
        if (String(itemFieldVal).toLowerCase() !== String(val).toLowerCase()) {
          return false;
        }
      }
    }
    return true;
  });
}
