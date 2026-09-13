/**
 * Universal entity kinds for Walkthruism.
 * Not every game uses every kind — modules activate a subset per game.
 */
export const UNIVERSAL_ENTITY_KINDS = [
  "game",
  "character",
  "weapon",
  "item",
  "enemy",
  "boss",
  "stage",
  "map",
  "location",
  "ability",
  "class",
  "faction",
  "quest",
  "guide",
  "build",
  "team",
  "achievement",
  "collectible",
  "material",
  "crafting",
  "currency",
  "banner",
  "event",
  "version",
  "patch",
  "news",
  "dlc",
  "expansion",
  // module-specific examples (still optional)
  "element",
  "skill",
  "equipment",
  "dungeon",
  "vehicle",
  "track",
  "livery",
  "championship",
] as const;

export type UniversalEntityKind = (typeof UNIVERSAL_ENTITY_KINDS)[number];

export function isUniversalEntityKind(v: string): v is UniversalEntityKind {
  return (UNIVERSAL_ENTITY_KINDS as readonly string[]).includes(v);
}
