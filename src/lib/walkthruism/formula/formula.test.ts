import { describe, expect, it } from "vitest";
import { runCalculation, getCalculationEngine } from "./registry";

describe("formula engines", () => {
  it("generic engine is deterministic", () => {
    const a = runCalculation({
      gameId: "test",
      engineId: "generic-stat",
      base: { atk: 1000, critRate: 0.5, critDmg: 1 },
      options: { skillMultiplier: 2 },
      enemy: { defense: 500, resistance: { physical: 0.1 } },
      character: { level: 90 },
    });
    const b = runCalculation({
      gameId: "test",
      engineId: "generic-stat",
      base: { atk: 1000, critRate: 0.5, critDmg: 1 },
      options: { skillMultiplier: 2 },
      enemy: { defense: 500, resistance: { physical: 0.1 } },
      character: { level: 90 },
    });
    expect(a.values.expectedDamage).toBe(b.values.expectedDamage);
    expect(a.values.expectedDamage).toBeGreaterThan(0);
  });

  it("genshin-like and wuwa-like are distinct engines", () => {
    expect(getCalculationEngine("genshin-like")?.id).toBe("genshin-like");
    expect(getCalculationEngine("wuthering-waves-like")?.id).toBe("wuthering-waves-like");
  });

  it("percent modifiers increase damage", () => {
    const base = runCalculation({
      gameId: "t",
      engineId: "generic-stat",
      base: { atk: 1000 },
      options: { skillMultiplier: 1 },
      enemy: { defense: 0, resistance: { physical: 0 } },
      character: { level: 90 },
    });
    const buffed = runCalculation({
      gameId: "t",
      engineId: "generic-stat",
      base: { atk: 1000 },
      modifiers: [{ id: "b1", percent: { atk: 0.5 } }],
      options: { skillMultiplier: 1 },
      enemy: { defense: 0, resistance: { physical: 0 } },
      character: { level: 90 },
    });
    expect(buffed.values.atk).toBeGreaterThan(base.values.atk);
  });
});
