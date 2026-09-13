/**
 * Template: copy this file to add a game engine without touching calculator UI.
 *
 * 1. Implement compute()
 * 2. registerCalculationEngine in plugins/index.ts
 * 3. Add { gameSlug, engineId } to calculator-modules.json
 */
import { createCalculationEngine } from "../create-engine";
import { num } from "../helpers";

export const ExampleGameEngine = createCalculationEngine({
  id: "example-game",
  label: "Example game engine (template)",
  gameIds: ["example-game-slug"],
  compute: ({ ctx, pipeline }) => {
    const atk = num(pipeline.resolved.atk);
    const skill = num(ctx.options?.skillMultiplier, 1);
    const raw = atk * skill * num(pipeline.multipliers.damage, 1);
    const critRate = Math.min(1, Math.max(0, num(pipeline.resolved.critRate, 0.05)));
    const critDmg = num(pipeline.resolved.critDmg, 0.5);
    const expected = raw * (1 + critRate * critDmg);
    return {
      values: {
        atk,
        rawDamage: raw,
        criticalHit: raw * (1 + critDmg),
        expectedDamage: expected,
      },
      breakdown: [
        { key: "atk", label: "ATK", value: atk },
        { key: "skill", label: "Skill mul", value: skill },
        { key: "expected", label: "Expected", value: expected },
      ],
    };
  },
});
