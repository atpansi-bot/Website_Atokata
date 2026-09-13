import type { CalculationContext, Modifier, StatMap } from "./types";

export function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function mergeFlat(target: StatMap, add?: StatMap): void {
  if (!add) return;
  for (const [k, v] of Object.entries(add)) {
    target[k] = num(target[k]) + num(v);
  }
}

export function modifierApplies(mod: Modifier, ctx: CalculationContext): boolean {
  const when = mod.when;
  if (!when) return true;
  if (when.characterState?.length) {
    const set = new Set(ctx.characterStates || []);
    if (!when.characterState.every((s) => set.has(s))) return false;
  }
  if (when.enemyState?.length) {
    const set = new Set(ctx.enemyStates || []);
    if (!when.enemyState.every((s) => set.has(s))) return false;
  }
  if (when.stacks) {
    const n = num(ctx.stacks?.[when.stacks.key]);
    if (when.stacks.min != null && n < when.stacks.min) return false;
    if (when.stacks.max != null && n > when.stacks.max) return false;
  }
  if (when.tags?.length) {
    const tags = new Set((ctx.options?.tags as string[]) || []);
    if (!when.tags.every((t) => tags.has(t))) return false;
  }
  return true;
}

export function collectModifiers(ctx: CalculationContext): {
  flat: StatMap;
  percent: StatMap;
  multipliers: StatMap;
  applied: string[];
} {
  const flat: StatMap = {};
  const percent: StatMap = {};
  const multipliers: StatMap = {};
  const applied: string[] = [];

  for (const mod of ctx.modifiers || []) {
    if (!modifierApplies(mod, ctx)) continue;
    applied.push(mod.id);
    mergeFlat(flat, mod.flat);
    mergeFlat(percent, mod.percent);
    if (mod.multipliers) {
      for (const [k, v] of Object.entries(mod.multipliers)) {
        multipliers[k] = (multipliers[k] ?? 1) * num(v, 1);
      }
    }
    if (mod.stacks && ctx.stacks) {
      const count = Math.min(
        num(ctx.stacks[mod.stacks.key]),
        num(mod.stacks.max, num(ctx.stacks[mod.stacks.key])),
      );
      if (count > 0 && mod.stacks.valuePerStack) {
        for (const [k, v] of Object.entries(mod.stacks.valuePerStack)) {
          flat[k] = num(flat[k]) + num(v) * count;
        }
      }
    }
  }
  return { flat, percent, multipliers, applied };
}

/** final = (base + flat) * (1 + percent) * product(multipliers) */
export function resolveStat(
  base: number,
  key: string,
  flat: StatMap,
  percent: StatMap,
  multipliers: StatMap,
): number {
  const f = num(flat[key]);
  const p = num(percent[key]);
  const m = multipliers[key] != null ? num(multipliers[key], 1) : 1;
  return (base + f) * (1 + p) * m;
}
