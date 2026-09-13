import modulesFile from "@/data/walkthruism/source/calculator-modules.json";
import { getGameBySlug, listGames } from "@/lib/walkthruism/db/client";
import { resolveCapabilities, hasCapability } from "@/lib/walkthruism/capabilities";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import type { Game } from "@/lib/walkthruism/db/schema";

export type CalculatorModule = {
  gameSlug: string;
  engineId: string;
  label?: string;
};

type FileShape = {
  modules?: CalculatorModule[];
};

const file = modulesFile as FileShape;

export function listCalculatorModules(): CalculatorModule[] {
  return Array.isArray(file.modules) ? file.modules : [];
}

export function getCalculatorModule(gameSlug: string): CalculatorModule | undefined {
  return listCalculatorModules().find((m) => m.gameSlug === gameSlug);
}

/** Games that may use the calculator UI — calculation module required. */
export function listCalculatorGames(): { game: Game; engineId: string }[] {
  const out: { game: Game; engineId: string }[] = [];
  const seen = new Set<string>();

  for (const mod of listCalculatorModules()) {
    const game = getGameBySlug(mod.gameSlug);
    if (!game) continue;
    seen.add(game.slug);
    out.push({ game, engineId: mod.engineId || "generic-stat" });
  }

  // Also include games with explicit hasDamageCalculator capability
  for (const game of listGames()) {
    if (seen.has(game.slug)) continue;
    const gmod = getModuleForGame(game.id) || getModuleForGame(game.slug);
    const explicit = (game.extensions as { capabilities?: { hasDamageCalculator?: boolean } })
      ?.capabilities;
    const caps = resolveCapabilities({
      module: gmod,
      explicit: explicit as import("@/lib/walkthruism/types").WtGameCapabilities | undefined,
      features: explicit?.hasDamageCalculator ? { damageCalculator: true } : undefined,
    });
    if (hasCapability(caps, "hasDamageCalculator")) {
      out.push({ game, engineId: "generic-stat" });
    }
  }

  return out;
}

export function gameHasCalculator(gameSlug: string): boolean {
  return listCalculatorGames().some((g) => g.game.slug === gameSlug);
}
