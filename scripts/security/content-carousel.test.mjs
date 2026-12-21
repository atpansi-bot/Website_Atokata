import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("content carousel is keyboard-focusable, user-controlled, and has no autoplay timer", () => {
  const source = readFileSync("src/components/common/content-carousel.tsx", "utf8");
  const styles = readFileSync("src/styles/content-carousel.css", "utf8");
  assert.ok(source.includes('aria-roledescription="carousel"'));
  assert.ok(source.includes("tabIndex={0}"));
  assert.ok(source.includes("scrollBy"));
  assert.ok(source.includes('matchMedia("(prefers-reduced-motion: reduce)")'));
  assert.doesNotMatch(source, /setInterval|setTimeout/);
  assert.ok(styles.includes("scroll-snap-type: x mandatory"));
  assert.ok(styles.includes("overflow-x: auto"));
});
