import type { CalculationEngine, CalculationContext, CalculationResult } from "./types";
import { collectModifiers, num, resolveStat } from "./helpers";

/**
 * Genshin-style damage pipeline (simplified, documented model):
 *   damage = talent * stat * (1+dmgBonus) * crit * defMult * resMult * reaction?
 *
 * Registered only for games that opt into engineId "genshin-like".
 * Not applied to the whole catalog by default.
 */
export class GenshinEngine implements CalculationEngine {
  readonly id = "genshin-like";
  readonly label = "Genshin-like damage model";
  readonly gameIds = ["genshin-impact"]; // opt-in by game id/slug registration

  calculate(ctx: CalculationContext): CalculationResult {
    const { flat, percent, multipliers, applied } = collectModifiers(ctx);
    const base = ctx.base || {};
    const warnings: string[] = [];

    const atk = resolveStat(num(base.atk), "atk", flat, percent, multipliers);
    const talent = num(ctx.options?.talentMultiplier, num(base.talent, 1));
    const dmgBonus = num(base.dmgBonus) + num(percent.dmgBonus) + num(flat.dmgBonus) * 0.01;
    const critRate = Math.min(
      1,
      Math.max(0, resolveStat(num(base.critRate, 0.05), "critRate", flat, percent, multipliers)),
    );
    const critDmg = resolveStat(num(base.critDmg, 0.5), "critDmg", flat, percent, multipliers);

    const charLv = num(ctx.character?.level, 90);
    const enemyDef = num(ctx.enemy?.defense, charLv * 5);
    // Genshin def multiplier approximation
    const defMult = (charLv + 100) / (charLv + 100 + enemyDef * (1 - num(flat.defIgnore) - num(percent.defIgnore)));

    const res = num(ctx.enemy?.resistance?.[String(ctx.options?.element || "physical")], 0.1);
    let resMult = 1 - res;
    if (res < 0) resMult = 1 - res / 2;
    else if (res >= 0.75) resMult = 1 / (4 * res + 1);

    let reaction = 1;
    const reactionType = String(ctx.options?.reaction || "");
    const em = resolveStat(num(base.em), "em", flat, percent, multipliers);
    if (reactionType === "amplifying") {
      // simplified vaporize/melt factor * EM bonus
      const baseAmp = num(ctx.options?.reactionMul, 1.5);
      const emBonus = (2.78 * em) / (em + 1400);
      reaction = baseAmp * (1 + emBonus);
    } else if (reactionType === "transformative") {
      reaction = num(ctx.options?.reactionMul, 1);
      warnings.push("transformative reactions use a separate base; treated as multiplier option");
    }

    const raw = atk * talent * (1 + dmgBonus) * defMult * resMult * reaction * num(multipliers.damage, 1);
    const expected = raw * (1 + critRate * critDmg);

    return {
      engineId: this.id,
      gameId: ctx.gameId,
      values: {
        atk,
        em,
        critRate,
        critDmg,
        defMult,
        resMult,
        reaction,
        rawDamage: raw,
        expectedDamage: expected,
        criticalHit: raw * (1 + critDmg),
      },
      breakdown: [
        { key: "atk", label: "ATK", value: atk },
        { key: "talent", label: "Talent multiplier", value: talent },
        { key: "dmgBonus", label: "DMG bonus", value: dmgBonus },
        { key: "defMult", label: "DEF multiplier", value: defMult },
        { key: "resMult", label: "RES multiplier", value: resMult },
        { key: "reaction", label: "Reaction", value: reaction },
        { key: "expected", label: "Expected damage", value: expected },
      ],
      appliedModifierIds: applied,
      warnings,
    };
  }
}
