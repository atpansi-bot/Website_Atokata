import type { Stage, StageDatabase } from "./schema";
import database from "@/data/walkthruism/stages/database.json";
import { hasCapability, resolveCapabilities } from "@/lib/walkthruism/capabilities";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import type { WtGameCapabilities } from "@/lib/walkthruism/types";

const db = database as unknown as StageDatabase;

export function listStagesForGame(gameSlugOrId: string): Stage[] {
  return (db.stages || []).filter(
    (s) => s.gameSlug === gameSlugOrId || s.gameId === gameSlugOrId,
  );
}

export function getStage(gameSlug: string, stageSlug: string): Stage | undefined {
  return (db.stages || []).find((s) => s.gameSlug === gameSlug && s.slug === stageSlug);
}

function caps(gameSlugOrId: string, explicit?: Partial<WtGameCapabilities>) {
  return resolveCapabilities({
    module: getModuleForGame(gameSlugOrId),
    explicit: explicit as WtGameCapabilities,
  });
}

export function gameHasStageArchive(
  gameSlugOrId: string,
  explicit?: Partial<WtGameCapabilities>,
): boolean {
  const c = caps(gameSlugOrId, explicit);
  return (
    hasCapability(c, "hasStages") ||
    hasCapability(c, "hasMaps") ||
    hasCapability(c, "hasLocations") ||
    hasCapability(c, "hasDungeons")
  );
}

export function listStagesIfCapable(
  gameSlugOrId: string,
  explicit?: Partial<WtGameCapabilities>,
): Stage[] {
  if (!gameHasStageArchive(gameSlugOrId, explicit)) return [];
  return listStagesForGame(gameSlugOrId);
}
