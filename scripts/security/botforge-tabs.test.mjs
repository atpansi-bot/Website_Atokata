import assert from "node:assert/strict";
import test from "node:test";
import { getNextBotforgeTab } from "../../src/lib/botforge/tab-navigation.ts";

test("Botforge tab arrows move between tools and wrap at either end", () => {
  assert.equal(getNextBotforgeTab("permissions", "ArrowRight"), "embed");
  assert.equal(getNextBotforgeTab("embed", "ArrowRight"), "permissions");
  assert.equal(getNextBotforgeTab("embed", "ArrowLeft"), "permissions");
  assert.equal(getNextBotforgeTab("permissions", "ArrowLeft"), "embed");
});

test("Home and End select the first and last Botforge tool", () => {
  assert.equal(getNextBotforgeTab("embed", "Home"), "permissions");
  assert.equal(getNextBotforgeTab("permissions", "End"), "embed");
});

test("unrelated keys do not move Botforge tab selection", () => {
  assert.equal(getNextBotforgeTab("permissions", "Tab"), null);
  assert.equal(getNextBotforgeTab("embed", "Escape"), null);
});
