import assert from "node:assert/strict";
import test from "node:test";
import {
  buildArticleOutline,
  estimateReadingTime,
  getRelatedHelpArticles,
} from "../../src/lib/help/article-meta.ts";

test("reading time has a one-minute minimum and rounds up", () => {
  assert.equal(estimateReadingTime([]), 1);
  assert.equal(estimateReadingTime(["one two three"]), 1);
  assert.equal(estimateReadingTime([Array(201).fill("word").join(" ")]), 2);
});

test("article outline is omitted for short pages", () => {
  assert.deepEqual(buildArticleOutline(["One paragraph.", "Another paragraph."]), []);
});

test("article outline creates stable anchors and concise excerpts", () => {
  const outline = buildArticleOutline([
    "Open the catalog and choose Browse to start filtering.",
    "Select a platform and genre to narrow the results.",
    "Clear filters when no matching result remains.",
  ]);

  assert.deepEqual(outline.map((item) => item.id), [
    "help-section-1",
    "help-section-2",
    "help-section-3",
  ]);
  assert.deepEqual(outline.map((item) => item.label), [
    "Open the catalog and choose Browse…",
    "Select a platform and genre to…",
    "Clear filters when no matching result remains.",
  ]);
});

test("related articles exclude the current page and unrelated categories", () => {
  const articles = [
    { slug: "current", category: "games" },
    { slug: "filters", category: "games" },
    { slug: "freshness", category: "games" },
    { slug: "faq", category: "general" },
    { slug: "guide", category: "games" },
  ];

  assert.deepEqual(
    getRelatedHelpArticles(articles, { slug: "current", category: "games" }).map((item) => item.slug),
    ["filters", "freshness", "guide"],
  );
  assert.deepEqual(
    getRelatedHelpArticles(articles, { slug: "current", category: "games" }, 1).map((item) => item.slug),
    ["filters"],
  );
});
