import type { GameModule, UniversalDatabase, UniversalEntity } from "./schema";
import { filterEntitiesForGame } from "./registry";
import database from "@/data/walkthruism/universal/database.json";

const db = database as unknown as UniversalDatabase;

export function getUniversalDatabase(): UniversalDatabase {
  return db;
}

export function listModules(): GameModule[] {
  return db.modules || [];
}

export function getModuleForGame(gameIdOrSlug: string): GameModule | undefined {
  return (db.modules || []).find(
    (m) => m.gameId === gameIdOrSlug || m.gameSlug === gameIdOrSlug,
  );
}

export function listEntities(gameId?: string): UniversalEntity[] {
  const all = db.entities || [];
  if (!gameId) return all;
  return all.filter((e) => e.gameId === gameId);
}

export function listActiveEntitiesForGame(gameIdOrSlug: string): UniversalEntity[] {
  const mod = getModuleForGame(gameIdOrSlug);
  const gameId = mod?.gameId || gameIdOrSlug;
  return filterEntitiesForGame(
    (db.entities || []).filter((e) => e.gameId === gameId),
    mod,
  );
}

export function getEntity(id: string): UniversalEntity | undefined {
  return (db.entities || []).find((e) => e.id === id);
}
