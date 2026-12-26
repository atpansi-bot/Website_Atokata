import test from "node:test";
import assert from "node:assert/strict";
import { gameDetailHead, createGameJsonLd, pageHead, truncateMetaDescription } from "./seo.ts";
import { games } from "../data/games.ts";

test("Meta descriptions normalize whitespace and truncate at a complete word", () => {
  assert.equal(
    truncateMetaDescription("A concise description ends cleanly", 28),
    "A concise description ends…",
  );
  assert.equal(truncateMetaDescription("  One   tidy line  ", 40), "One tidy line");
  assert.equal(truncateMetaDescription("supercalifragilistic rest", 10), "supercalifragilistic");
  assert.equal(truncateMetaDescription("anything", 0), "");
  assert.equal(truncateMetaDescription("too long", 1), "…");
});

test("Game Detail SEO - generates comprehensive metadata and OpenGraph with actual data", () => {
  const sampleGame = games[0]!;
  assert.ok(sampleGame, "At least one game must exist");

  const head = gameDetailHead({
    title: sampleGame.title,
    slug: sampleGame.slug,
    description: sampleGame.note,
    year: sampleGame.year,
    studio: sampleGame.studio,
    developer: sampleGame.studio,
    platforms: sampleGame.platforms,
    rating: { score: 95, scale: 100 },
    siteSubdomain: "main",
  });

  // 1. Title & Description
  const titleTag = head.meta.find((m) => "title" in m) as { title: string } | undefined;
  assert.ok(titleTag?.title.includes(sampleGame.title));
  assert.ok(titleTag?.title.includes(String(sampleGame.year)));

  const descTag = head.meta.find((m) => "name" in m && m.name === "description") as
    | { content: string }
    | undefined;
  assert.ok(descTag?.content.length && descTag.content.length > 20);

  // 2. Canonical Link
  const canonicalLink = head.links.find((l) => l.rel === "canonical");
  assert.equal(canonicalLink?.href, `https://atokata.my.id/games/${sampleGame.slug}`);

  // 3. OpenGraph Tags
  const ogTitle = head.meta.find((m) => "property" in m && m.property === "og:title") as
    | { content: string }
    | undefined;
  assert.ok(ogTitle?.content.includes(sampleGame.title));

  const ogType = head.meta.find((m) => "property" in m && m.property === "og:type") as
    | { content: string }
    | undefined;
  assert.equal(ogType?.content, "article");

  // 4. Twitter / X Social Preview
  const twitterCard = head.meta.find((m) => "name" in m && m.name === "twitter:card") as
    | { content: string }
    | undefined;
  assert.equal(twitterCard?.content, "summary_large_image");

  // 5. JSON-LD Structured Data
  assert.ok(head.scripts?.length);
  const ldJsonScript = head.scripts[0]!;
  assert.equal(ldJsonScript.type, "application/ld+json");

  const parsed = JSON.parse(ldJsonScript.children) as Record<string, unknown>;
  assert.equal(parsed["@context"], "https://schema.org");
  assert.equal(parsed["@type"], "VideoGame");
  assert.equal(parsed.name, sampleGame.title);
  assert.deepEqual(parsed.gamePlatform, sampleGame.platforms);
  assert.equal((parsed.author as { name: string }).name, sampleGame.studio);
});

test("Game Detail SEO - createGameJsonLd produces valid Schema.org VideoGame structure", () => {
  const jsonLd = createGameJsonLd(
    {
      title: "Genshin Impact",
      slug: "genshin-impact",
      developer: "HoYoverse",
      year: 2020,
      platforms: ["PC", "PS5", "Android", "iOS"],
      genres: ["Action RPG", "Open World"],
      rating: { score: 92, scale: 100, voteCount: 5000 },
    },
    "https://walkthruism.atokata.my.id/games/genshin-impact",
  );

  assert.equal(jsonLd["@type"], "VideoGame");
  assert.equal(jsonLd.name, "Genshin Impact");
  assert.equal(jsonLd.url, "https://walkthruism.atokata.my.id/games/genshin-impact");
  assert.equal((jsonLd.author as { name: string }).name, "HoYoverse");
  assert.equal(
    (jsonLd.aggregateRating as { ratingValue: number }).ratingValue,
    92,
  );
});

test("Shared page metadata applies the same word-safe description to search and social snippets", () => {
  const description =
    "A thoughtful page description that should not stop halfway through a word and should remain clear to readers. ".repeat(3);
  const head = pageHead({ title: "Profile", description, path: "/profile" });
  const contentOf = (item: (typeof head.meta)[number] | undefined) =>
    item && "content" in item ? item.content : undefined;
  const values = [
    contentOf(head.meta.find((item) => "name" in item && item.name === "description")),
    contentOf(head.meta.find((item) => "property" in item && item.property === "og:description")),
    contentOf(head.meta.find((item) => "name" in item && item.name === "twitter:description")),
  ];
  assert.equal(new Set(values).size, 1);
  assert.ok(values[0]!.length <= 155);
  assert.ok(values[0]!.endsWith("…"));
  assert.ok(description.startsWith(`${values[0]!.slice(0, -1)} `));
});

test("Product pages use their own canonical hostname and brand metadata", () => {
  const cases = [
    { path: "/help/faq", canonical: "https://help.atokata.my.id/faq", brand: "Help" },
    { path: "/botforge", canonical: "https://botforge.atokata.my.id", brand: "BotForge" },
    { path: "/walkthruism/games", canonical: "https://walkthruism.atokata.my.id/games", brand: "Walkthruism" },
    { path: "/walkthruism/guides", canonical: "https://walkthruism.atokata.my.id/guides", brand: "Walkthruism" },
    { path: "/walkthruism/calculator", canonical: "https://walkthruism.atokata.my.id/calculator", brand: "Walkthruism" },
    { path: "/help/status", canonical: "https://help.atokata.my.id/status", brand: "Help" },
  ];

  for (const item of cases) {
    const head = pageHead({ title: "Section", description: "A section description.", path: item.path });
    assert.equal(head.links[0]?.href, item.canonical);
    assert.ok(head.meta.some((meta) => "property" in meta && meta.property === "og:site_name" && meta.content === item.brand));
  }
});

test("product page titles append each site's brand only once", () => {
  const cases = [
    { path: "/help", title: "Guides and support", expected: "Guides and support · Help" },
    { path: "/botforge", title: "Multi-platform bot workbench", expected: "Multi-platform bot workbench · BotForge" },
    { path: "/walkthruism", title: "Game database, guides and tools", expected: "Game database, guides and tools · Walkthruism" },
  ];

  for (const item of cases) {
    const head = pageHead({ title: item.title, description: "Product page.", path: item.path });
    const title = head.meta.find((meta) => "title" in meta);
    assert.equal(title && "title" in title ? title.title : undefined, item.expected);
  }
});

test("Game structured data never fabricates an aggregate rating count", () => {
  const jsonLd = createGameJsonLd(
    { title: "Unrated Game", slug: "unrated-game", rating: { score: 88, scale: 100 } },
    "https://walkthruism.atokata.my.id/games/unrated-game",
  );
  assert.equal("aggregateRating" in jsonLd, false);
});

test("Walkthruism game images use the Walkthruism origin", () => {
  const head = gameDetailHead({
    title: "Example",
    slug: "example",
    image: "/walkthruism/game.jpg",
    siteSubdomain: "walkthruism",
  });
  assert.ok(head.meta.some((meta) => "property" in meta && meta.property === "og:image" && meta.content === "https://walkthruism.atokata.my.id/walkthruism/game.jpg"));
});

test("VideoGame JSON-LD omits attributes that are not supported by source data", () => {
  const jsonLd = createGameJsonLd(
    { title: "Unverified Title", slug: "unverified-title" },
    "https://walkthruism.atokata.my.id/games/unverified-title",
  );

  assert.equal("description" in jsonLd, false);
  assert.equal("gamePlatform" in jsonLd, false);
  assert.equal("genre" in jsonLd, false);
  assert.equal("author" in jsonLd, false);
  assert.equal("publisher" in jsonLd, false);
  assert.equal("aggregateRating" in jsonLd, false);
});
