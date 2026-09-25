import type { GameModule, UniversalEntity } from "./schema";
import { isUniversalEntityKind, type UniversalEntityKind } from "./entity-kinds";

/**
 * Example module profiles (documentation + defaults).
 * Actual activation is per-game in modules JSON — not forced globally.
 */
export const EXAMPLE_MODULE_PROFILES: Record<string, UniversalEntityKind[]> = {
  /** Gacha-like — only when that game enables them */
  "profile:gacha-character": ["character", "weapon", "element", "banner", "event", "currency"],
  /** Class-based RPG */
  "profile:class-rpg": ["class", "skill", "equipment", "dungeon", "quest", "ability"],
  /** Racing */
  "profile:racing": ["vehicle", "track", "livery", "championship", "event"],
  /** Core only */
  "profile:core": ["guide", "achievement", "version", "patch", "news", "dlc", "expansion"],
};

export function kindsForModule(mod: GameModule): Set<string> {
  return new Set(mod.enabledKinds);
}

/** Entity is visible only if its game module enables that kind (or kind is "game") */
export function isEntityActiveForModule(
  entity: UniversalEntity,
  mod: GameModule | undefined,
): boolean {
  if (entity.kind === "game") return true;
  if (!mod) return false;
  return mod.enabledKinds.includes(entity.kind);
}

export function filterEntitiesForGame(
  entities: UniversalEntity[],
  mod: GameModule | undefined,
): UniversalEntity[] {
  if (!mod) return entities.filter((e) => e.kind === "game");
  const allowed = kindsForModule(mod);
  allowed.add("game");
  return entities.filter((e) => e.gameId === mod.gameId && allowed.has(e.kind));
}

export function assertKind(kind: string): UniversalEntityKind {
  if (!isUniversalEntityKind(kind)) {
    throw new Error(`Unknown entity kind: ${kind}`);
  }
  return kind;
}
