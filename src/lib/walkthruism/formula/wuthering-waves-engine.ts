import type { CalculationEngine, CalculationContext, CalculationResult } from "./types";
import { collectModifiers, num, resolveStat } from "./helpers";

/**
 * Wuthering Waves-oriented model (simplified):
 * heavier emphasis on combat states, liberation/resonance skill multipliers,
 * and stack-style buffs. Not identical to live client formulas.
 *
 * Only used when engineId is "wuthering-waves-like" or game registers it.
 */
export class WutheringWavesEngine implements CalculationEngine {
  readonly id = "wuthering-waves-like";
  readonly label = "Wuthering Waves-like model";
  readonly gameIds = ["wuthering-waves"];

  calculate(ctx: CalculationContext): CalculationResult {
    const { flat, percent, multipliers, applied } = collectModifiers(ctx);
    const base = ctx.base || {};
    const warnings: string[] = [];

    const atk = resolveStat(num(base.atk), "atk", flat, percent, multipliers);
    const skill = num(ctx.options?.skillMultiplier, 1);
    const liberation = num(ctx.options?.liberationMultiplier, 0);
    const heavy = num(ctx.options?.heavyMultiplier, 0);
    const dmgBonus = num(base.dmgBonus) + num(percent.dmgBonus);
    const critRate = Math.min(
      1,
      Math.max(0, resolveStat(num(base.critRate, 0.05), "critRate", flat, percent, multipliers)),
    );
    const critDmg = resolveStat(num(base.critDmg, 0.5), "critDmg", flat, percent, multipliers);

    // State bonus example: intro skill / outro presence
    let stateMul = 1;
    const states = new Set(ctx.characterStates || []);
    if (states.has("outro")) stateMul *= 1 + num(percent.outroBonus, 0.2);
    if (states.has("intro")) stateMul *= 1 + num(percent.introBonus, 0.1);

    const enemyDef = num(ctx.enemy?.defense, 800);
    const charLv = num(ctx.character?.level, 90);
    const defMult = (charLv * 8 + 800) / (charLv * 8 + 800 + enemyDef * (1 - num(percent.defIgnore)));

    const res = num(ctx.enemy?.resistance?.[String(ctx.options?.attribute || "physical")], 0);
    const resMult = Math.max(0.1, 1 - res);

    const skillPart = atk * skill;
    const libPart = atk * liberation;
    const heavyPart = atk * heavy;
    const combined = (skillPart + libPart + heavyPart) * (1 + dmgBonus) * stateMul * defMult * resMult * num(multipliers.damage, 1);
    const expected = combined * (1 + critRate * critDmg);

    if (!liberation && !heavy && skill === 1) {
      warnings.push("Provide skillMultiplier / liberationMultiplier in options for meaningful results");
    }

    return {
      engineId: this.id,
      gameId: ctx.gameId,
      values: {
        atk,
        critRate,
        critDmg,
        stateMul,
        defMult,
        resMult,
        rawDamage: combined,
        expectedDamage: expected,
        criticalHit: combined * (1 + critDmg),
      },
      breakdown: [
        { key: "skillPart", label: "Skill portion", value: skillPart },
        { key: "liberationPart", label: "Liberation portion", value: libPart },
        { key: "stateMul", label: "State multiplier", value: stateMul },
        { key: "expected", label: "Expected damage", value: expected },
      ],
      appliedModifierIds: applied,
      warnings,
    };
  }
}
