import test from "node:test";
import assert from "node:assert/strict";
import { gameDetailHead, createGameJsonLd } from "./seo.ts";
import { games } from "../data/games.ts";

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
  assert.equal(ogType?.content, "video.other");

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
