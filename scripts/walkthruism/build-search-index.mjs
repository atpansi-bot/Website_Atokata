#!/usr/bin/env node
/**
 * Build Fuse/FlexSearch-ready global search index from Global Game Database.
 * Auto-generated at build — UI must not hardcode game lists.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const dbPath = join(root, "src/data/walkthruism/db/database.json");
const outDir = join(root, "src/data/walkthruism/search");
const publicOut = join(root, "public/walkthruism/data");

const db = JSON.parse(await readFile(dbPath, "utf8"));

const byId = (arr) => new Map((arr || []).map((x) => [x.id, x]));

const publishers = byId(db.publishers);
const developers = byId(db.developers);
const studios = byId(db.studios);
const engines = byId(db.engines);
const genres = byId(db.genres);
const tags = byId(db.tags);
const platforms = byId(db.platforms);
const languages = byId(db.languages);
const regions = byId(db.regions);

function names(ids, map) {
  return (ids || []).map((id) => map.get(id)?.name).filter(Boolean);
}

const documents = (db.games || []).map((g) => {
  const publisherNames = names(g.publisherIds, publishers);
  const developerNames = names(g.developerIds, developers);
  const studioNames = names(g.studioIds, studios);
  const engineNames = names(g.engineIds, engines);
  const genreNames = names(g.genreIds, genres);
  const tagNames = names(g.tagIds, tags);
  // Derive searchable tags from genres/modes signals already on the game (no invented publishers)
  const derivedTags = new Set(tagNames);
  for (const gn of names(g.genreIds, genres)) {
    const low = gn.toLowerCase();
    if (low.includes("indie")) derivedTags.add("Indie");
    if (low === "open world" || low.includes("open-world") || low.includes("open world")) derivedTags.add("Open World");
  }
  if (g.multiplayer) derivedTags.add("Multiplayer");
  if (g.singleplayer) derivedTags.add("Singleplayer");
  if (g.coop) derivedTags.add("Co-op");
  if (g.competitive) derivedTags.add("Competitive");
  // modeIds resolved names
  for (const mid of g.modeIds || []) {
    const m = (db.modes || []).find((x) => x.id === mid);
    if (m?.name) derivedTags.add(m.name);
  }
  const tagNamesFinal = [...derivedTags];
  const platformNames = names(g.platformIds, platforms);
  const languageNames = names(g.languageIds, languages);
  const regionNames = names(g.regionIds, regions);
  const alt = g.alternativeTitles || [];

  return {
    id: g.id,
    slug: g.slug,
    title: g.title,
    alternativeTitles: alt,
    publishers: publisherNames,
    developers: developerNames,
    studios: studioNames,
    engines: engineNames,
    genres: genreNames,
    tags: tagNamesFinal,
    platforms: platformNames,
    languages: languageNames,
    regions: regionNames,
    description: g.description || "",
    releaseYear: g.releaseYear ?? null,
    status: g.status,
    ratingScore: g.rating?.score ?? null,
    contentVisibility: g.contentVisibility || (g.adultContent?.hasSexualContent ? "adult" : g.adultContent?.hasAdultThemes ? "mature" : "safe"),
    // Single haystack for simple filters + Fuse keys below
    haystack: [
      g.title,
      ...alt,
      ...publisherNames,
      ...developerNames,
      ...studioNames,
      ...engineNames,
      ...genreNames,
      ...tagNamesFinal,
      ...platformNames,
      ...languageNames,
      ...regionNames,
      g.description || "",
    ]
      .join(" ")
      .toLowerCase(),
  };
});

const indexMeta = {
  generatedAt: new Date().toISOString(),
  documentCount: documents.length,
  fields: [
    "title",
    "alternativeTitles",
    "publishers",
    "developers",
    "studios",
    "engines",
    "genres",
    "tags",
    "platforms",
    "languages",
    "regions",
  ],
  fuseKeys: [
    { name: "title", weight: 0.28 },
    { name: "alternativeTitles", weight: 0.12 },
    { name: "publishers", weight: 0.1 },
    { name: "developers", weight: 0.1 },
    { name: "studios", weight: 0.06 },
    { name: "engines", weight: 0.05 },
    { name: "genres", weight: 0.1 },
    { name: "tags", weight: 0.06 },
    { name: "platforms", weight: 0.07 },
    { name: "languages", weight: 0.03 },
    { name: "regions", weight: 0.03 },
  ],
};

await mkdir(outDir, { recursive: true });
await mkdir(publicOut, { recursive: true });
await mkdir(join(publicOut, "search"), { recursive: true });

function visOf(d) {
  const v = d.contentVisibility || "safe";
  return v === "adult" || v === "mature" ? v : "safe";
}

const safeDocs = documents.filter((d) => visOf(d) === "safe");
const matureDocs = documents.filter((d) => visOf(d) === "mature");
const adultDocs = documents.filter((d) => visOf(d) === "adult");

function pack(docs, visibility) {
  return {
    meta: {
      ...indexMeta,
      documentCount: docs.length,
      visibility,
      note:
        visibility === "adult"
          ? "UX-gated payload — not a security boundary; not included in default client bundle."
          : visibility === "safe"
            ? "Default public payload for Safe mode."
            : "Fetched when Mature mode is selected.",
    },
    documents: docs,
  };
}

// Default index = SAFE only (bundled / static import). Adult never in default payload.
const safePack = pack(safeDocs, "safe");
await writeFile(join(outDir, "games-search-index.json"), JSON.stringify(safePack));
await writeFile(join(publicOut, "games-search-index.json"), JSON.stringify(safePack));
await writeFile(join(publicOut, "search", "safe.json"), JSON.stringify(safePack));
await writeFile(join(publicOut, "search", "mature.json"), JSON.stringify(pack(matureDocs, "mature")));
// Adult: public path exists for post-gate fetch only — not statically imported into the app shell.
await writeFile(join(publicOut, "search", "adult.json"), JSON.stringify(pack(adultDocs, "adult")));
// Manifest without embedding adult rows
await writeFile(
  join(publicOut, "search", "manifest.json"),
  JSON.stringify({
    generatedAt: indexMeta.generatedAt,
    classes: {
      safe: { path: "/walkthruism/data/search/safe.json", count: safeDocs.length, default: true },
      mature: { path: "/walkthruism/data/search/mature.json", count: matureDocs.length, default: false },
      adult: {
        path: "/walkthruism/data/search/adult.json",
        count: adultDocs.length,
        default: false,
        requiresAgeGate: true,
        securityNote: "Age gate is UX access control, not DRM. Do not treat as a security barrier.",
      },
    },
  }),
);

await writeFile(
  join(outDir, "fuse-options.json"),
  JSON.stringify(
    {
      keys: indexMeta.fuseKeys,
      threshold: 0.38,
      ignoreLocation: true,
      includeScore: true,
    },
    null,
    2,
  ),
);

console.log(
  `[search-index] total=${documents.length} safe=${safeDocs.length} mature=${matureDocs.length} adult=${adultDocs.length}`,
);
