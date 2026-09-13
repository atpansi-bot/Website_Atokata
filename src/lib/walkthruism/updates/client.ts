import type { Patch, PatchDatabase } from "./schema";
import database from "@/data/walkthruism/updates/database.json";
import { hasCapability, resolveCapabilities } from "@/lib/walkthruism/capabilities";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import type { WtGameCapabilities } from "@/lib/walkthruism/types";

const db = database as unknown as PatchDatabase;

export function listAllPatches(): Patch[] {
  return [...(db.patches || [])].sort((a, b) =>
    String(b.releasedAt || "").localeCompare(String(a.releasedAt || "")),
  );
}

export function listPatchesForGame(gameSlugOrId: string): Patch[] {
  return listAllPatches().filter(
    (p) => p.gameSlug === gameSlugOrId || p.gameId === gameSlugOrId,
  );
}

export function getPatch(gameSlug: string, patchSlug: string): Patch | undefined {
  return (db.patches || []).find((p) => p.gameSlug === gameSlug && p.slug === patchSlug);
}

export function gameHasUpdatesArchive(
  gameSlugOrId: string,
  explicit?: Partial<WtGameCapabilities>,
): boolean {
  const caps = resolveCapabilities({
    module: getModuleForGame(gameSlugOrId),
    explicit: explicit as WtGameCapabilities,
  });
  // Updates are useful for most games; allow if versions/patches capability OR any patch rows exist
  if (hasCapability(caps, "hasVersions") || hasCapability(caps, "hasPatches")) return true;
  return listPatchesForGame(gameSlugOrId).length > 0;
}
