import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("the active art-direction layer has no gradient or glass treatments", () => {
  const css = read("src/styles/art-direction.css");
  assert.doesNotMatch(css, /(?:radial|linear|conic)-gradient\s*\(/i);
  assert.doesNotMatch(css, /backdrop-filter\s*:\s*blur/i);
  assert.match(css, /site-shell::before[\s\S]*?display:\s*none/i);
  assert.match(css, /site-shell--botforge\s*\{[\s\S]*?--color-primary:\s*#8c5037/i);
  assert.match(css, /site-shell--walkthruism\s*\{[\s\S]*?--color-primary:\s*#50644c/i);
});

test("the active art-direction stylesheet is loaded after the product styles", () => {
  const shell = read("src/components/layout/site-shell.tsx");
  assert.ok(shell.indexOf('import "@/styles/art-direction.css"') > shell.indexOf('import "@/styles/accessible-controls.css"'));
  assert.doesNotMatch(shell, /template-layout\.css/);
});

test("first visit is light in both server rendering and the pre-hydration script", () => {
  const theme = read("src/lib/theme.ts");
  const root = read("src/routes/__root.tsx");
  assert.match(theme, /if \(typeof window === "undefined"\) return "light"/);
  assert.match(theme, /useState<Theme>\("light"\)/);
  assert.match(theme, /useState<ResolvedTheme>\("light"\)/);
  assert.doesNotMatch(root, /s==="dark"\|\|!s/);
});

test("BotForge no longer presents a fake terminal index", () => {
  const bot = read("src/routes/botforge.tsx");
  assert.ok(bot.includes("bf-tool-index"));
  assert.doesNotMatch(bot, /bf-console|WORKSPACE INDEX|bf-status-dot/);
  assert.ok(bot.includes('href="#toolbox"'));
  assert.ok(bot.includes('href="#flow-sketcher"'));
});

test("Walkthruism home directs visitors by task rather than showing a numbered stats strip", () => {
  const walk = read("src/routes/walkthruism.index.tsx");
  assert.ok(walk.includes("wt-start-here"));
  assert.doesNotMatch(walk, /wt-catalog-card|wt-entry-points|wt-game-list__number/);
  assert.ok(walk.includes('to="/walkthruism/games"'));
  assert.ok(walk.includes('to="/walkthruism/guides"'));
  assert.ok(walk.includes('to="/walkthruism/updates"'));
});

test("Hub and Help keep the shared monochrome header and footer", () => {
  const css = read("src/styles/clean-archive.css");
  assert.match(css, /\.site-shell--main \.site-header[\s\S]*?background:\s*#fff\s*!important/);
  assert.match(css, /\.site-shell--help \.site-header[\s\S]*?background:\s*#fff\s*!important/);
  assert.match(css, /\.site-shell--main \.site-footer\.clean-footer[\s\S]*?background:\s*#0b0b0b\s*!important/);
  assert.match(css, /\.site-shell--help \.site-footer\.clean-footer[\s\S]*?background:\s*#0b0b0b\s*!important/);
});


test("shared page headings do not depend on scroll-reveal or micro-label styling", () => {
  const header = read("src/components/layout/page-header.tsx");
  assert.doesNotMatch(header, /stagger-in|font-mono.*tracking-wider/);
  assert.match(header, /font-serif/);
});

test("each product family declares its own readable type pairing", () => {
  const css = read("src/styles/product-type.css");
  assert.ok(css.includes('--font-sans: "Avenir Next"'));
  assert.ok(css.includes("--font-sans: Tahoma"));
  assert.ok(css.includes('--font-sans: "Trebuchet MS"'));
  assert.ok(css.includes("--font-sans: Verdana"));
  assert.ok(css.includes('--font-serif: "Palatino Linotype"'));
  assert.ok(css.includes("--font-mono: Consolas"));
});

test("game cards and comparison panels do not use decorative score stars or micro-labels", () => {
  const game = read("src/components/common/game-card.tsx");
  const compare = read("src/components/common/compare-panel.tsx");
  assert.doesNotMatch(game, /★/);
  assert.doesNotMatch(compare, /Entitas A|Entitas B/);
});

test("product typography loads after the shared art direction layer", () => {
  const shell = read("src/components/layout/site-shell.tsx");
  assert.ok(shell.indexOf('import "@/styles/product-type.css"') > shell.indexOf('import "@/styles/art-direction.css"'));
});


test("shared product styles contain no gradient, glow blur, or glass header treatment", () => {
  for (const path of [
    "src/styles.css",
    "src/styles/clean-archive.css",
    "src/styles/monochrome-refresh.css",
    "src/styles/product-type.css",
  ]) {
    const css = read(path);
    assert.ok(!css.includes("radial-gradient("), path);
    assert.ok(!css.includes("linear-gradient("), path);
    assert.ok(!css.includes("conic-gradient("), path);
    assert.ok(!css.includes("backdrop-filter: blur"), path);
    assert.ok(!css.includes("filter: blur"), path);
  }
  const clean = read("src/styles/clean-archive.css");
  assert.ok(!clean.includes("border-radius: 999px"));
});


test("all four products inherit the same ink, paper and stone color system", () => {
  const css = read("src/styles/product-type.css");
  for (const value of ["#0c0d0c", "#141513", "#f0eee8", "#8f8d85", "#c8ccd4"]) {
    assert.ok(css.includes(value), value);
  }
  for (const product of ["main", "help", "botforge", "walkthruism"]) {
    assert.match(css, new RegExp(`\\.site-shell--${product}\\s*\\{[\\s\\S]*?--font-sans:`));
  }
  assert.ok(!css.includes("radial-gradient("));
  assert.ok(!css.includes("linear-gradient("));
  assert.ok(!css.includes("backdrop-filter: blur"));
});

test("the shared shell has no decorative left rail, floating shadow or reveal motion", () => {
  const css = read("src/styles/product-type.css");
  assert.match(css, /border-left-color:\s*var\\(--border\\)\\s*!important/);
  assert.match(css, /box-shadow:\s*none\\s*!important/);
  assert.match(css, /\.stagger-in[\\s\\S]*?animation:\s*none\\s*!important/);
});
