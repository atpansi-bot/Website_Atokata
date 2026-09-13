import type { WtGameCapabilities } from "./types";
import type { GameModule } from "@/lib/walkthruism/universal";

export const CAPABILITY_LABELS: Record<keyof WtGameCapabilities, string> = {
  hasCharacters: "Characters",
  hasWeapons: "Weapons",
  hasItems: "Items",
  hasEnemies: "Enemies",
  hasBosses: "Bosses",
  hasStages: "Stages",
  hasMaps: "Maps",
  hasLocations: "Locations",
  hasAbilities: "Abilities",
  hasClasses: "Classes",
  hasFactions: "Factions",
  hasQuests: "Quests",
  hasGuides: "Guides",
  hasBuilds: "Builds",
  hasTeams: "Teams",
  hasAchievements: "Achievements",
  hasCollectibles: "Collectibles",
  hasMaterials: "Materials",
  hasCrafting: "Crafting",
  hasCurrency: "Currency",
  hasElements: "Elements",
  hasBanners: "Banners",
  hasEvents: "Events",
  hasVersions: "Versions",
  hasPatches: "Patches",
  hasNews: "News",
  hasDlc: "DLC",
  hasExpansions: "Expansions",
  hasDamageCalculator: "Damage calculator",
  hasVehicles: "Vehicles",
  hasTracks: "Tracks",
  hasLiveries: "Liveries",
  hasChampionships: "Championships",
  hasDeck: "Deck / cards",
  hasSkills: "Skills",
  hasEquipment: "Equipment",
  hasDungeons: "Dungeons",
};

/** Map universal entity kind → capability flag */
export const KIND_TO_CAPABILITY: Record<string, keyof WtGameCapabilities> = {
  character: "hasCharacters",
  weapon: "hasWeapons",
  item: "hasItems",
  enemy: "hasEnemies",
  boss: "hasBosses",
  stage: "hasStages",
  map: "hasMaps",
  location: "hasLocations",
  ability: "hasAbilities",
  class: "hasClasses",
  faction: "hasFactions",
  quest: "hasQuests",
  guide: "hasGuides",
  build: "hasBuilds",
  team: "hasTeams",
  achievement: "hasAchievements",
  collectible: "hasCollectibles",
  material: "hasMaterials",
  crafting: "hasCrafting",
  currency: "hasCurrency",
  element: "hasElements",
  banner: "hasBanners",
  event: "hasEvents",
  version: "hasVersions",
  patch: "hasPatches",
  news: "hasNews",
  dlc: "hasDlc",
  expansion: "hasExpansions",
  vehicle: "hasVehicles",
  track: "hasTracks",
  livery: "hasLiveries",
  championship: "hasChampionships",
  skill: "hasSkills",
  equipment: "hasEquipment",
  dungeon: "hasDungeons",
};

/** Default empty — UI must not assume modules exist. */
export function emptyCapabilities(): WtGameCapabilities {
  return {
    hasCharacters: false,
    hasWeapons: false,
    hasItems: false,
    hasEnemies: false,
    hasBosses: false,
    hasStages: false,
    hasMaps: false,
    hasLocations: false,
    hasAbilities: false,
    hasClasses: false,
    hasFactions: false,
    hasQuests: false,
    hasGuides: false,
    hasBuilds: false,
    hasTeams: false,
    hasAchievements: false,
    hasCollectibles: false,
    hasMaterials: false,
    hasCrafting: false,
    hasCurrency: false,
    hasElements: false,
    hasBanners: false,
    hasEvents: false,
    hasVersions: false,
    hasPatches: false,
    hasNews: false,
    hasDlc: false,
    hasExpansions: false,
    hasDamageCalculator: false,
    hasVehicles: false,
    hasTracks: false,
    hasLiveries: false,
    hasChampionships: false,
    hasDeck: false,
    hasSkills: false,
    hasEquipment: false,
    hasDungeons: false,
  };
}

export function activeCapabilities(
  caps: WtGameCapabilities | undefined | null,
): { key: keyof WtGameCapabilities; label: string }[] {
  if (!caps) return [];
  return (Object.keys(CAPABILITY_LABELS) as (keyof WtGameCapabilities)[])
    .filter((k) => caps[k])
    .map((k) => ({ key: k, label: CAPABILITY_LABELS[k] }));
}

export function hasCapability(
  caps: WtGameCapabilities | undefined | null,
  key: keyof WtGameCapabilities,
): boolean {
  return Boolean(caps?.[key]);
}

/**
 * Derive capabilities from explicit flags and/or game module enabledKinds.
 * Explicit `true` wins; module kinds turn flags on; never invent calculators.
 */
export function resolveCapabilities(opts: {
  explicit?: Partial<WtGameCapabilities> | null;
  module?: GameModule | null;
  /** Optional feature flags not tied to entity kinds */
  features?: { damageCalculator?: boolean; deck?: boolean };
}): WtGameCapabilities {
  const base = emptyCapabilities();
  const mod = opts.module;
  if (mod?.enabledKinds?.length) {
    for (const kind of mod.enabledKinds) {
      const cap = KIND_TO_CAPABILITY[kind];
      if (cap) base[cap] = true;
    }
  }
  if (opts.features?.damageCalculator) base.hasDamageCalculator = true;
  if (opts.features?.deck) base.hasDeck = true;
  if (opts.explicit) {
    for (const key of Object.keys(opts.explicit) as (keyof WtGameCapabilities)[]) {
      if (opts.explicit[key] === true) base[key] = true;
      if (opts.explicit[key] === false) base[key] = false;
    }
  }
  return base;
}

/**
 * Gate UI sections: return children only when capability is true.
 * Prevents empty shells for unsupported systems.
 */
export function capabilitySections(
  caps: WtGameCapabilities,
): Partial<Record<keyof WtGameCapabilities, boolean>> {
  const out: Partial<Record<keyof WtGameCapabilities, boolean>> = {};
  for (const key of Object.keys(CAPABILITY_LABELS) as (keyof WtGameCapabilities)[]) {
    out[key] = Boolean(caps[key]);
  }
  return out;
}
