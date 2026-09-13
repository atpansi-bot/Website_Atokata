import type { CalculationEngine, CalculationContext, CalculationResult } from "./types";
import { collectModifiers, num, resolveStat } from "./helpers";

/**
 * Generic engine: no game-specific assumptions.
 * Supports flat, %, multipliers, optional crit expectation, simple def/res factors.
 */
export class GenericStatEngine implements CalculationEngine {
  readonly id = "generic-stat";
  readonly label = "Generic stat engine";
  readonly gameIds?: string[] = undefined;

  calculate(ctx: CalculationContext): CalculationResult {
    const { flat, percent, multipliers, applied } = collectModifiers(ctx);
    const base = ctx.base || {};
    const warnings: string[] = [];

    const atk = resolveStat(num(base.atk), "atk", flat, percent, multipliers);
    const hp = resolveStat(num(base.hp), "hp", flat, percent, multipliers);
    const def = resolveStat(num(base.def), "def", flat, percent, multipliers);
    const em = resolveStat(num(base.em ?? base.mastery), "em", flat, percent, multipliers);

    const dmgBonus = num(percent.dmgBonus) + num(flat.dmgBonus) * 0.01;
    const critRate = Math.min(
      1,
      Math.max(0, resolveStat(num(base.critRate, 0.05), "critRate", flat, percent, multipliers)),
    );
    const critDmg = resolveStat(num(base.critDmg, 0.5), "critDmg", flat, percent, multipliers);

    const channel = ctx.channel || "atk";
    const skillMul = num(ctx.options?.skillMultiplier, 1);
    let scalingStat = atk;
    if (channel === "hp") scalingStat = hp;
    else if (channel === "def") scalingStat = def;
    else if (channel === "em") scalingStat = em;

    let raw = scalingStat * skillMul * (1 + dmgBonus) * num(multipliers.damage, 1);

    // Defense factor if enemy.defense provided (generic form: attackerLv+100 / (atk+100 + def))
    const enemyDef = ctx.enemy?.defense;
    const charLv = num(ctx.character?.level, 90);
    if (enemyDef != null) {
      const defFactor = (charLv + 100) / (charLv + 100 + num(enemyDef));
      raw *= defFactor;
    } else {
      warnings.push("enemy.defense absent — defense factor skipped");
    }

    // Resistance (generic: 1 - res, with soft dimish above 0.75)
    const resKey = String(ctx.options?.resistanceKey || "physical");
    let res = num(ctx.enemy?.resistance?.[resKey]);
    res += num(flat[`res_${resKey}`]) + num(percent[`res_${resKey}`]);
    let resMul = 1 - res;
    if (res > 0.75) resMul = 1 / (1 + 4 * res);
    else if (res < 0) resMul = 1 - res / 2;
    raw *= resMul;

    // Penetration as effective res reduction
    const pen = num(flat.penetration) + num(percent.penetration);
    if (pen) {
      raw *= 1 + pen * 0.1;
    }

    const critExpect = raw * (1 + critRate * critDmg);
    const critHit = raw * (1 + critDmg);

    return {
      engineId: this.id,
      gameId: ctx.gameId,
      values: {
        atk,
        hp,
        def,
        em,
        critRate,
        critDmg,
        rawDamage: raw,
        criticalHit: critHit,
        expectedDamage: critExpect,
      },
      breakdown: [
        { key: "scalingStat", label: `Scaling (${channel})`, value: scalingStat },
        { key: "skillMul", label: "Skill multiplier", value: skillMul },
        { key: "dmgBonus", label: "Damage bonus", value: dmgBonus },
        { key: "resMul", label: "Resistance multiplier", value: resMul },
        { key: "raw", label: "Non-crit damage", value: raw },
        { key: "expected", label: "Expected (crit)", value: critExpect },
      ],
      appliedModifierIds: applied,
      warnings,
    };
  }
}
