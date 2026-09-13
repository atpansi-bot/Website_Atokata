/**
 * Modifier Pipeline — stage between Context and Result.
 * Engines may call runModifierPipeline() or use collectModifiers() helpers.
 */
import type { CalculationContext, Modifier, StatMap } from "./types";
import { collectModifiers, modifierApplies, num, resolveStat } from "./helpers";

export type PipelineStageName =
  | "collect"
  | "apply-flat"
  | "apply-percent"
  | "apply-multipliers"
  | "resolve-stats";

export type PipelineIntermediate = {
  flat: StatMap;
  percent: StatMap;
  multipliers: StatMap;
  appliedModifierIds: string[];
  resolved: StatMap;
};

/**
 * Canonical modifier pipeline:
 * Context.modifiers → filter by conditions → aggregate flat/%/mult → resolve base stats.
 */
export function runModifierPipeline(
  ctx: CalculationContext,
  statKeys: string[] = ["atk", "hp", "def", "em", "critRate", "critDmg", "dmgBonus"],
): PipelineIntermediate {
  const { flat, percent, multipliers, applied } = collectModifiers(ctx);
  const resolved: StatMap = {};
  for (const key of statKeys) {
    const baseVal = num(ctx.base?.[key]);
    resolved[key] = resolveStat(baseVal, key, flat, percent, multipliers);
  }
  return {
    flat,
    percent,
    multipliers,
    appliedModifierIds: applied,
    resolved,
  };
}

export function listApplicableModifiers(ctx: CalculationContext): Modifier[] {
  return (ctx.modifiers || []).filter((m) => modifierApplies(m, ctx));
}
