import type {
  CalculationContext,
  CalculationEngine,
  CalculationResult,
  CalculationBreakdownLine,
  StatMap,
} from "./types";
import { runModifierPipeline } from "./modifier-pipeline";
import { num } from "./helpers";

export type EngineComputeFn = (args: {
  ctx: CalculationContext;
  pipeline: ReturnType<typeof runModifierPipeline>;
}) => {
  values: StatMap;
  breakdown: CalculationBreakdownLine[];
  warnings?: string[];
};

/**
 * Factory for game-specific engines — add a new game without rewriting the calculator UI.
 *
 * @example
 * export const MyGameEngine = createCalculationEngine({
 *   id: "my-game",
 *   label: "My Game",
 *   gameIds: ["my-game-slug"],
 *   compute: ({ ctx, pipeline }) => { ... }
 * });
 * registerCalculationEngine(MyGameEngine);
 */
export function createCalculationEngine(opts: {
  id: string;
  label: string;
  gameIds?: string[];
  statKeys?: string[];
  compute: EngineComputeFn;
}): CalculationEngine {
  return {
    id: opts.id,
    label: opts.label,
    gameIds: opts.gameIds,
    calculate(ctx: CalculationContext): CalculationResult {
      const pipeline = runModifierPipeline(ctx, opts.statKeys);
      const out = opts.compute({ ctx, pipeline });
      return {
        engineId: opts.id,
        gameId: ctx.gameId,
        values: out.values,
        breakdown: out.breakdown,
        appliedModifierIds: pipeline.appliedModifierIds,
        warnings: out.warnings,
      };
    },
  };
}

/** Minimal example using the factory — safe default for unknown games */
export function createPassthroughEngine(id: string, label: string, gameIds?: string[]): CalculationEngine {
  return createCalculationEngine({
    id,
    label,
    gameIds,
    compute: ({ pipeline }) => {
      const atk = num(pipeline.resolved.atk);
      return {
        values: { ...pipeline.resolved, rawDamage: atk, expectedDamage: atk },
        breakdown: [{ key: "atk", label: "ATK (resolved)", value: atk }],
      };
    },
  });
}
