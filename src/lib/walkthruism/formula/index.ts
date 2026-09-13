export type {
  CalculationEngine,
  CalculationContext,
  CalculationResult,
  Modifier,
  StatMap,
} from "./types";
export { GenericStatEngine } from "./generic-stat-engine";
export { GenshinEngine } from "./genshin-engine";
export { WutheringWavesEngine } from "./wuthering-waves-engine";
export {
  listCalculationEngines,
  getCalculationEngine,
  resolveEngineForGame,
  runCalculation,
  registerCalculationEngine,
} from "./registry";
export { createCalculationEngine, createPassthroughEngine } from "./create-engine";
export { runModifierPipeline, listApplicableModifiers } from "./modifier-pipeline";
export {
  listCalculatorModules,
  listCalculatorGames,
  gameHasCalculator,
  getCalculatorModule,
} from "./calculator-modules";

// Load plugins when formula package is imported (calculator page, etc.)
import { loadFormulaPlugins } from "./plugins/index";
loadFormulaPlugins();
