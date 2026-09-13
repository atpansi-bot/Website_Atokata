/**
 * Per-game calculation engine types.
 * No universal combat formula — each engine interprets context its own way.
 */

export type StatMap = Record<string, number>;

export type Modifier = {
  id: string;
  label?: string;
  /** additive flat */
  flat?: StatMap;
  /** additive percent (0.5 = +50%) keyed by stat */
  percent?: StatMap;
  /** multiplicative independent multipliers (e.g. 1.2) */
  multipliers?: StatMap;
  /** conditions the engine may evaluate */
  when?: {
    characterState?: string[];
    enemyState?: string[];
    stacks?: { key: string; min?: number; max?: number };
    tags?: string[];
  };
  stacks?: { key: string; max: string | number; valuePerStack?: StatMap };
};

export type CalculationContext = {
  gameId: string;
  engineId: string;
  /** base character / weapon stats before modifiers */
  base: StatMap;
  /** active buff/debuff modifiers */
  modifiers?: Modifier[];
  /** character state flags (e.g. "infusion-pyro", "on-field") */
  characterStates?: string[];
  /** enemy state flags */
  enemyStates?: string[];
  /** stack counters */
  stacks?: Record<string, number>;
  /** enemy defense-related inputs */
  enemy?: {
    level?: number;
    defense?: number;
    resistance?: StatMap;
  };
  character?: {
    level?: number;
  };
  /** which damage channel to compute (engine-defined keys) */
  channel?: string;
  /** free-form engine options */
  options?: Record<string, unknown>;
};

export type CalculationBreakdownLine = {
  key: string;
  label: string;
  value: number;
  note?: string;
};

export type CalculationResult = {
  engineId: string;
  gameId: string;
  /** primary numeric outcomes */
  values: StatMap;
  breakdown: CalculationBreakdownLine[];
  /** modifiers that applied */
  appliedModifierIds: string[];
  warnings?: string[];
};

export interface CalculationEngine {
  readonly id: string;
  readonly label: string;
  /** games this engine is registered for (empty = manual only) */
  readonly gameIds?: string[];
  calculate(context: CalculationContext): CalculationResult;
}
