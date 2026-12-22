import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("shared progress indicator uses one product colour and no glow", () => {
  const source = read("src/components/layout/route-progress-bar.tsx");
  assert.match(source, /bg-primary/);
  assert.doesNotMatch(source, /bg-gradient|boxShadow|shadow-\[|Glowing leading-edge spark/);
});

test("sorting and search menus do not use glass, giant corners or floating shadows", () => {
  for (const path of [
    "src/components/common/sort-menu.tsx",
    "src/components/common/search-box.tsx",
  ]) {
    const source = read(path);
    assert.doesNotMatch(source, /backdrop-blur|rounded-2xl|shadow-xl|shadow-2xl|animate-in/);
  }
});

test("shared navigation, modal and drawer use solid surfaces", () => {
  for (const path of [
    "src/components/common/navigation.tsx",
    "src/components/layout/mobile-nav.tsx",
    "src/components/common/modal.tsx",
    "src/components/common/drawer.tsx",
  ]) {
    const source = read(path);
    assert.doesNotMatch(source, /backdrop-blur|shadow-2xl|shadow-lg|rounded-2xl|rounded-3xl/);
  }
});

test("mobile filters and export preview avoid glass and layered shadows", () => {
  for (const path of [
    "src/components/filters/schema-filter-bar.tsx",
    "src/components/common/export-modal.tsx",
  ]) {
    const source = read(path);
    assert.doesNotMatch(source, /backdrop-blur|shadow-2xl|shadow-xl|rounded-2xl|rounded-3xl/);
  }
});

test("game detail headings contain no decorative sparkle icon", () => {
  const source = read("src/routes/games.$slug.tsx");
  assert.doesNotMatch(source, /Sparkles/);
});

test("shared interaction surfaces are flattened consistently", () => {
  const css = read("src/styles/art-direction.css");
  assert.match(css, /\[class\*="rounded-2xl"\][\s\S]*?border-radius:\s*3px\s*!important/);
  assert.match(css, /\[class\*="shadow-"\][\s\S]*?box-shadow:\s*none\s*!important/);
  assert.match(css, /\[class\*="backdrop-blur"\][\s\S]*?backdrop-filter:\s*none\s*!important/);
});


test("portaled dialogs, search palette, and notifications use restrained surfaces", () => {
  for (const path of [
    "src/components/ui/dialog.tsx",
    "src/components/search/command-palette.tsx",
    "src/components/ui/toast.tsx",
    "src/components/common/drawer.tsx",
  ]) {
    const source = read(path);
    assert.doesNotMatch(
      source,
      /backdrop-blur|rounded-(?:full|xl|2xl|3xl)|rounded-t-3xl|shadow-(?:lg|xl|2xl)|animate-in|uppercase tracking-wider/,
    );
  }
});

test("shared game cards and comparison tables avoid oversized card styling", () => {
  for (const path of [
    "src/components/common/game-card.tsx",
    "src/components/common/compare-panel.tsx",
    "src/components/common/entity-table.tsx",
  ]) {
    const source = read(path);
    assert.doesNotMatch(source, /rounded-(?:full|xl|2xl|3xl)|shadow-(?:lg|xl|2xl)|uppercase tracking-wider/);
  }
});
