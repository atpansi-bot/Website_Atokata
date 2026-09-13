import { describe, expect, it } from "vitest";
import { calculateCurrency } from "./calculator";
import type { GameCurrencyProfile } from "./schema";

const sample: GameCurrencyProfile = {
  id: "test",
  gameId: "test",
  gameSlug: "test",
  currencyName: "Primogem",
  currencyPerPull: 160,
  daily: { amount: 60 },
  weekly: { amount: 0 },
};

describe("currency calculator", () => {
  it("scales from dataset daily rate", () => {
    const r = calculateCurrency(sample, { mode: "7" });
    expect(r.totalCurrency).toBe(60 * 7);
    expect(r.totalPulls).toBe((60 * 7) / 160);
    expect(r.averageDaily).toBe(60);
  });
});
