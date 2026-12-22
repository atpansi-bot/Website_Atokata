import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");

test("Atokata home never renders a leaked undefined placeholder", () => {
  const home = read("src/routes/index.tsx");
  assert.doesNotMatch(home, />\s*undefined\s*</i);
});

test("BotForge uses task labels instead of numbered wireframe copy", () => {
  const route = read("src/routes/botforge.tsx");
  const flow = read("src/components/botforge/flow-sketcher.tsx");
  const source = route + "\n" + flow;
  assert.doesNotMatch(
    source,
    /BOTFORGE\s*\/\s*TOOLS\s*01|BUILDER\s*\/\s*EXPERIMENT|01\s*\/\s*TRIGGER|02\s*\/\s*CONDITION|03\s*\/\s*ACTION|SIMULATOR\s*\/\s*TEST MESSAGE|START FROM A TEMPLATE/i,
  );
  assert.match(flow, /<span>Trigger<\/span>/);
  assert.match(flow, /<span>Condition<\/span>/);
  assert.match(flow, /<span>Action<\/span>/);
});

test("BotForge flow diagram is flat rather than a nested accent-card treatment", () => {
  const css = read("src/styles/botforge-flow-sketcher.css");
  assert.match(css, /\.bf-flow__canvas\s*\{[^}]*border:\s*0;/s);
  assert.doesNotMatch(css, /border-left:\s*3px\s+solid/);
});

test("Walkthruism describes its actual guide and data functions", () => {
  const home = read("src/routes/walkthruism.index.tsx");
  assert.doesNotMatch(home, /Game reference,<br \/><em>in one place\./);
  assert.match(home, /Game guides,<br \/><em>data, and tools\./);
});

test("Help landing page identifies the content visitors can find", () => {
  const home = read("src/routes/help.index.tsx");
  assert.match(home, /Guides and support\./);
});
