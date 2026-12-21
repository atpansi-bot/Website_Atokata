import assert from "node:assert/strict";
import test from "node:test";
import {
  HELP_SEARCH_MAX_LENGTH,
  normalizeHelpQuery,
  validateHelpSearchParams,
} from "../../src/lib/help/search-params.ts";

test("normalizes help query whitespace and enforces a bounded query length", () => {
  assert.equal(normalizeHelpQuery("  reset password  "), "reset password");
  assert.equal(normalizeHelpQuery("x".repeat(HELP_SEARCH_MAX_LENGTH + 10)).length, HELP_SEARCH_MAX_LENGTH);
  assert.equal(normalizeHelpQuery("  "), "");
});

test("preserves a valid category and normalized query from the URL", () => {
  assert.deepEqual(validateHelpSearchParams({ q: "  bot token  ", category: "teknis" }), {
    q: "bot token",
    category: "teknis",
  });
});

test("defaults missing, malformed, and unknown values safely", () => {
  assert.deepEqual(validateHelpSearchParams({}), { q: undefined, category: "all" });
  assert.deepEqual(validateHelpSearchParams({ q: 42, category: "unknown" }), {
    q: undefined,
    category: "all",
  });
  assert.deepEqual(validateHelpSearchParams({ q: "   ", category: ["game"] }), {
    q: undefined,
    category: "all",
  });
});

test("keeps only the bounded portion of an oversized URL query", () => {
  const query = "reset ".repeat(100);
  const result = validateHelpSearchParams({ q: query, category: "game" });
  assert.equal(result.q?.length, HELP_SEARCH_MAX_LENGTH);
  assert.equal(result.category, "game");
});
