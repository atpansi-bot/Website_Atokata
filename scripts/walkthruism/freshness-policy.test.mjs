import assert from "node:assert/strict";
import test from "node:test";
import {
  classifySourceFreshness,
  SOURCE_FRESHNESS_WINDOW_DAYS,
} from "./snapshot-manager.mjs";

test("catalog freshness window is thirty days for low-volatility reference data", () => {
  assert.equal(SOURCE_FRESHNESS_WINDOW_DAYS, 30);
  assert.equal(
    classifySourceFreshness("2026-12-05T05:35:14.076Z", new Date("2026-12-26T06:52:00.000Z")),
    "live",
  );
});

test("sources older than the configured window remain stale", () => {
  assert.equal(
    classifySourceFreshness("2026-12-05T00:00:00.000Z", new Date("2027-01-05T00:00:00.000Z")),
    "stale",
  );
});

test("missing, malformed, and future source timestamps are unavailable", () => {
  const now = new Date("2026-12-26T00:00:00.000Z");
  assert.equal(classifySourceFreshness(null, now), "unavailable");
  assert.equal(classifySourceFreshness("not-a-date", now), "unavailable");
  assert.equal(classifySourceFreshness("2026-12-27T00:00:00.000Z", now), "unavailable");
});
