import type { Monster, MonsterDatabase } from "./schema";
import database from "@/data/walkthruism/monsters/database.json";
import { hasCapability, resolveCapabilities } from "@/lib/walkthruism/capabilities";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import type { WtGameCapabilities } from "@/lib/walkthruism/types";

const db = database as unknown as MonsterDatabase;

export function listAllMonsters(): Monster[] {
  return db.monsters || [];
}

export function listMonstersForGame(gameSlugOrId: string): Monster[] {
  return (db.monsters || []).filter(
    (m) => m.gameSlug === gameSlugOrId || m.gameId === gameSlugOrId,
  );
}

export function getMonster(gameSlug: string, monsterSlug: string): Monster | undefined {
  return (db.monsters || []).find((m) => m.gameSlug === gameSlug && m.slug === monsterSlug);
}

function capsForGame(gameSlugOrId: string, explicit?: Partial<WtGameCapabilities>) {
  const mod = getModuleForGame(gameSlugOrId);
  return resolveCapabilities({ module: mod, explicit: explicit as WtGameCapabilities });
}

/** Enemies/bosses only when game enables the capability — no empty archive UI as a feature. */
export function listMonstersIfCapable(
  gameSlugOrId: string,
  explicit?: Partial<WtGameCapabilities>,
): Monster[] {
  const caps = capsForGame(gameSlugOrId, explicit);
  if (!hasCapability(caps, "hasBosses") && !hasCapability(caps, "hasEnemies")) {
    return [];
  }
  return listMonstersForGame(gameSlugOrId);
}

export function gameHasMonsterArchive(
  gameSlugOrId: string,
  explicit?: Partial<WtGameCapabilities>,
): boolean {
  const caps = capsForGame(gameSlugOrId, explicit);
  return hasCapability(caps, "hasBosses") || hasCapability(caps, "hasEnemies");
}
