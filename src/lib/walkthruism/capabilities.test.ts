import { describe, expect, it } from "vitest";
import { emptyCapabilities, resolveCapabilities, hasCapability, activeCapabilities } from "./capabilities";

describe("GameCapabilities", () => {
  it("defaults all false", () => {
    const c = emptyCapabilities();
    expect(Object.values(c).every((v) => v === false)).toBe(true);
  });

  it("module enables subset only", () => {
    const c = resolveCapabilities({
      module: {
        gameId: "a",
        gameSlug: "a",
        enabledKinds: ["character", "weapon", "banner"],
      },
    });
    expect(c.hasCharacters).toBe(true);
    expect(c.hasWeapons).toBe(true);
    expect(c.hasBanners).toBe(true);
    expect(c.hasVehicles).toBe(false);
    expect(c.hasDamageCalculator).toBe(false);
  });

  it("explicit false can disable module kind", () => {
    const c = resolveCapabilities({
      module: { gameId: "a", gameSlug: "a", enabledKinds: ["character"] },
      explicit: { hasCharacters: false },
    });
    expect(hasCapability(c, "hasCharacters")).toBe(false);
  });

  it("activeCapabilities lists only true flags", () => {
    const c = resolveCapabilities({
      module: { gameId: "a", gameSlug: "a", enabledKinds: ["vehicle", "track"] },
    });
    const keys = activeCapabilities(c).map((x) => x.key);
    expect(keys).toContain("hasVehicles");
    expect(keys).toContain("hasTracks");
    expect(keys).not.toContain("hasCharacters");
  });
});
