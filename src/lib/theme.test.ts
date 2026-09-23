import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyTheme, getStoredTheme, THEME_KEY } from "./theme.ts";

describe("theme persistence and resolution", () => {
  it("defaults to system when no theme in storage", () => {
    const theme = getStoredTheme();
    assert.equal(theme, "system");
  });

  it("exposes expected theme key", () => {
    assert.equal(THEME_KEY, "theme");
  });

  it("gracefully handles applyTheme in non-browser environments", () => {
    const resolvedLight = applyTheme("light");
    assert.equal(resolvedLight, "light");

    const resolvedDark = applyTheme("dark");
    assert.equal(resolvedDark, "dark");
  });
});
