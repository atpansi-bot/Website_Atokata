import { registerCalculationEngine } from "../registry";
import { ExampleGameEngine } from "./example-game-engine";

let pluginsLoaded = false;

export function loadFormulaPlugins(): void {
  if (pluginsLoaded) return;
  pluginsLoaded = true;
  registerCalculationEngine(ExampleGameEngine);
}
