import type { CalculationEngine, CalculationContext, CalculationResult } from "./types";
import { GenericStatEngine } from "./generic-stat-engine";
import { GenshinEngine } from "./genshin-engine";
import { WutheringWavesEngine } from "./wuthering-waves-engine";

/**
 * Calculation Registry
 *        ↓
 * Game (calculator-modules / gameIds)
 *        ↓
 * Game Calculation Engine
 *        ↓
 * Ability / options (context)
 *        ↓
 * Modifier Pipeline
 *        ↓
 * Result
 */

const engines: CalculationEngine[] = [
  new GenericStatEngine(),
  new GenshinEngine(),
  new WutheringWavesEngine(),
];

const byId = new Map(engines.map((e) => [e.id, e]));
let pluginsPromise: Promise<void> | null = null;

async function ensurePluginsAsync(): Promise<void> {
  if (!pluginsPromise) {
    pluginsPromise = import("./plugins/index")
      .then((m) => {
        m.loadFormulaPlugins();
      })
      .catch(() => {
        /* no plugins */
      });
  }
  await pluginsPromise;
}

function ensurePluginsSync(): void {
  // Sync path used by UI: plugins registered on first list/get via void ensurePluginsAsync
  void ensurePluginsAsync();
}

export function listCalculationEngines(): CalculationEngine[] {
  ensurePluginsSync();
  return [...engines];
}

export function getCalculationEngine(id: string): CalculationEngine | undefined {
  ensurePluginsSync();
  return byId.get(id);
}

export function resolveEngineForGame(gameIdOrSlug: string, engineId?: string): CalculationEngine {
  ensurePluginsSync();
  if (engineId && byId.has(engineId)) return byId.get(engineId)!;
  const registered = engines.find((e) => e.gameIds?.includes(gameIdOrSlug));
  if (registered) return registered;
  return byId.get("generic-stat")!;
}

export function runCalculation(context: CalculationContext): CalculationResult {
  const engine = resolveEngineForGame(context.gameId, context.engineId);
  return engine.calculate({ ...context, engineId: engine.id });
}

/** Public extension point — new games register without rewriting calculator UI. */
export function registerCalculationEngine(engine: CalculationEngine): void {
  if (byId.has(engine.id)) {
    const idx = engines.findIndex((e) => e.id === engine.id);
    if (idx >= 0) engines[idx] = engine;
    byId.set(engine.id, engine);
    return;
  }
  engines.push(engine);
  byId.set(engine.id, engine);
}
