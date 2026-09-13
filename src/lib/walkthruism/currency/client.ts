import type { CurrencyDatabase, GameCurrencyProfile } from "./schema";
import database from "@/data/walkthruism/currency/database.json";
import { hasCapability, resolveCapabilities } from "@/lib/walkthruism/capabilities";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import type { WtGameCapabilities } from "@/lib/walkthruism/types";

const db = database as unknown as CurrencyDatabase;

export function listCurrencyProfiles(): GameCurrencyProfile[] {
  return db.profiles || [];
}

export function getCurrencyProfile(gameSlugOrId: string): GameCurrencyProfile | undefined {
  return (db.profiles || []).find(
    (p) => p.gameSlug === gameSlugOrId || p.gameId === gameSlugOrId,
  );
}

/**
 * Module visible only when:
 * 1) a currency profile exists in the dataset, and
 * 2) the game enables hasCurrency or hasBanners.
 * Non-gacha / no-currency games never get this UI.
 */
export function shouldShowCurrencyModule(
  gameSlugOrId: string,
  explicit?: Partial<WtGameCapabilities>,
): boolean {
  if (!getCurrencyProfile(gameSlugOrId)) return false;
  const caps = resolveCapabilities({
    module: getModuleForGame(gameSlugOrId),
    explicit: explicit as WtGameCapabilities,
  });
  return hasCapability(caps, "hasCurrency") || hasCapability(caps, "hasBanners");
}
