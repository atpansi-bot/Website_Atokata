import { describe, expect, it } from "vitest";
import { applyContentModeFilter, passesContentMode } from "./query-filter";

const safeGame = { contentVisibility: "safe" as const, tags: ["Indie"] };
const matureGame = { contentVisibility: "mature" as const, tags: ["Horror"] };
const adultGame = {
  contentVisibility: "adult" as const,
  tags: ["Sexual content"],
};
const pornTag = { tags: ["Pornographic"], contentVisibility: "safe" as const };

describe("content mode query filter", () => {
  it("Safe excludes adult, mature, pornographic tags", () => {
    const rows = [safeGame, matureGame, adultGame, pornTag];
    const out = applyContentModeFilter(rows, "safe");
    expect(out).toEqual([safeGame]);
  });

  it("Mature allows mature, blocks adult-only", () => {
    const out = applyContentModeFilter([safeGame, matureGame, adultGame, pornTag], "mature");
    expect(out).toContainEqual(safeGame);
    expect(out).toContainEqual(matureGame);
    expect(out).not.toContainEqual(adultGame);
    expect(out).not.toContainEqual(pornTag);
  });

  it("Adult allows adult after mode is adult", () => {
    expect(passesContentMode(adultGame, "adult")).toBe(true);
    expect(applyContentModeFilter([adultGame], "adult")).toHaveLength(1);
  });
});
