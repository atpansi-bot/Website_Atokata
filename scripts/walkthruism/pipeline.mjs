#!/usr/bin/env node
/**
 * Walkthruism hybrid Jamstack pipeline (build/CI only)
 *
 * Data Source Layer (see src/lib/walkthruism/adapters):
 *   DataSourceAdapter<T> { fetch, validate, normalize }
 *   - GoogleSheetsAdapter   (optional CI URL — never in browser)
 *   - GitHubContentAdapter  (repo JSON/CSV)
 *   - JsonAdapter           (committed file)
 *   - MarkdownAdapter       (content/guides)
 *   - ExternalApiAdapter    (optional enrichment — NOT SPOF)
 *
 * On external failure: use snapshot / mark unavailable — never invent rows.
 */
import { readFile, writeFile, mkdir, access, readdir } from "node:fs/promises";
import { parseGuideMarkdown } from "./parse-guide-md.mjs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = join(root, "src/data/walkthruism/source");
const generatedDir = join(root, "src/data/walkthruism/generated");
const publicData = join(root, "public/walkthruism/data");
const mdGuidesDir = join(root, "content/guides");

function fail(msg) {
  console.error("[pipeline]", msg);
  process.exit(1);
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function readJson(p) {
  return JSON.parse(await readFile(p, "utf8"));
}

function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  if (!lines.length) return [];
  const split = (line) => {
    const cols = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (q && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = !q;
      } else if (ch === "," && !q) {
        cols.push(cur);
        cur = "";
      } else cur += ch;
    }
    cols.push(cur);
    return cols.map((c) => c.trim());
  };
  const headers = split(lines[0]);
  return lines.slice(1).filter(Boolean).map((line) => {
    const cols = split(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = cols[i] ?? "";
    });
    return row;
  });
}

function listField(v) {
  if (Array.isArray(v)) return v.map(String).map((s) => s.trim()).filter(Boolean);
  return String(v || "")
    .split(/[|;]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// ——— INGESTION (local first; optional remote only if env set — never in browser) ———
async function ingest() {
  const stages = { source: "local" };
  let gamesRaw = null;

  // Optional CI-only remote (no credentials in repo; URL may be public published CSV)
  const csvUrl = process.env.SHEETS_GAMES_CSV_URL;
  const jsonUrl = process.env.SHEETS_GAMES_JSON_URL;
  if (jsonUrl || csvUrl) {
    try {
      const url = jsonUrl || csvUrl;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (jsonUrl) {
        const data = await res.json();
        gamesRaw = Array.isArray(data) ? data : data.games;
        stages.source = "remote-json";
      } else {
        gamesRaw = parseCsv(await res.text());
        stages.source = "remote-csv";
      }
      console.log(`[pipeline:ingest] remote ${stages.source} rows=${gamesRaw?.length ?? 0}`);
    } catch (e) {
      console.warn(`[pipeline:ingest] remote failed (${e.message}) — falling back to GitHub files`);
    }
  }

  if (!gamesRaw?.length) {
    const jsonPath = join(sourceDir, "games.json");
    const csvPath = join(sourceDir, "games.csv");
    if (await exists(jsonPath)) {
      const data = await readJson(jsonPath);
      gamesRaw = Array.isArray(data) ? data : data.games;
      stages.source = "github-json";
    } else if (await exists(csvPath)) {
      gamesRaw = parseCsv(await readFile(csvPath, "utf8"));
      stages.source = "github-csv";
    }
  }

  if (!gamesRaw?.length) {
    console.warn("[pipeline] no games yet — emitting empty catalog (site under construction)");
    gamesRaw = [];
  }

  let genres = [];
  let platforms = [];
  let guides = [];
  if (await exists(join(sourceDir, "genres.json"))) genres = await readJson(join(sourceDir, "genres.json"));
  if (await exists(join(sourceDir, "platforms.json"))) platforms = await readJson(join(sourceDir, "platforms.json"));
  if (await exists(join(sourceDir, "guides.json"))) guides = await readJson(join(sourceDir, "guides.json"));

  // Markdown guides from GitHub (structured sections)
  if (await exists(mdGuidesDir)) {
    const files = (await readdir(mdGuidesDir)).filter((f) => (f.endsWith(".md") || f.endsWith(".mdx")) && !/^readme\.md$/i.test(f));
    for (const f of files) {
      const raw = await readFile(join(mdGuidesDir, f), "utf8");
      const fileSlug = f.replace(/\.mdx?$/, "");
      const parsed = parseGuideMarkdown(raw, fileSlug);
      const idx = guides.findIndex((g) => g.slug === parsed.slug);
      if (idx >= 0) {
        // MD is source of truth for sections/summary when present
        guides[idx] = {
          ...guides[idx],
          ...parsed,
          title: parsed.title || guides[idx].title,
          summary: parsed.summary || guides[idx].summary,
          sections: parsed.sections?.length ? parsed.sections : guides[idx].sections,
          sources: parsed.sources?.length ? parsed.sources : guides[idx].sources,
        };
      } else {
        guides.push(parsed);
      }
    }
  }

  return { gamesRaw, genres, platforms, guides, stages };

}

// ——— VALIDATION ———
function validate(gamesRaw) {
  const seenId = new Set();
  const seenSlug = new Set();
  const errors = [];
  gamesRaw.forEach((row, i) => {
    const ctx = `row ${i + 1}`;
    const id = String(row.id || row.slug || "").trim();
    const slug = String(row.slug || "").trim();
    const title = String(row.title || "").trim();
    if (!id) errors.push(`${ctx}: missing id`);
    if (!slug) errors.push(`${ctx}: missing slug`);
    if (!title) errors.push(`${ctx}: missing title`);
    if (id && seenId.has(id)) errors.push(`${ctx}: duplicate id ${id}`);
    if (slug && seenSlug.has(slug)) errors.push(`${ctx}: duplicate slug ${slug}`);
    if (id) seenId.add(id);
    if (slug) seenSlug.add(slug);
    const year = Number(row.release_year);
    if (!Number.isFinite(year) || year < 1970 || year > 2100) {
      errors.push(`${ctx} (${slug}): invalid release_year`);
    }
  });
  if (errors.length) {
    errors.slice(0, 20).forEach((e) => console.error("  ", e));
    if (errors.length > 20) console.error(`  … +${errors.length - 20} more`);
    fail(`validation failed (${errors.length} issues)`);
  }
  console.log(`[pipeline:validate] OK ${gamesRaw.length} games`);
}

// ——— NORMALIZATION ———
function normalize(gamesRaw) {
  return gamesRaw.map((row) => {
    const year = Number(row.release_year);
    const meta =
      row.metacritic === "" || row.metacritic == null || row.metacritic === undefined
        ? null
        : Number(row.metacritic);
    return {
      id: String(row.id || row.slug).trim(),
      slug: String(row.slug).trim(),
      title: String(row.title).trim(),
      release_year: year,
      developer: String(row.developer || "").trim(),
      publisher: String(row.publisher || "").trim(),
      summary: String(row.summary || "").trim(),
      metacritic: Number.isFinite(meta) ? meta : null,
      series_id: row.series_id ? String(row.series_id) : null,
      genres: listField(row.genres),
      platforms: listField(row.platforms),
      status: row.status || "released",
      contentVisibility: row.contentVisibility || "safe",
      capabilities: row.capabilities || undefined,
    };
  });
}

// ——— RELATIONSHIP RESOLVER ———
function resolveRelations(games, genres, platforms, guides) {
  const genreByName = new Map(genres.map((g) => [g.name.toLowerCase(), g]));
  const platformByName = new Map(platforms.map((p) => [p.name.toLowerCase(), p]));
  const gamesBySlug = {};

  for (const g of games) {
    const genreRows = g.genres
      .map((name) => genreByName.get(String(name).toLowerCase()))
      .filter(Boolean)
      .map((x) => ({ id: x.id, name: x.name, description: x.description || "" }));
    const platformRows = g.platforms
      .map((name) => platformByName.get(String(name).toLowerCase()))
      .filter(Boolean)
      .map((x) => ({ id: x.id, name: x.name, family: x.family || "" }));
    const relatedGuides = guides
      .filter((x) => x.gameSlug === g.slug || x.game?.slug === g.slug)
      .map((x) => ({
        slug: x.slug,
        title: x.title,
        summary: x.summary,
        difficulty: x.difficulty || "normal",
        content_kind: x.content_kind || "guide",
      }));
    gamesBySlug[g.slug] = {
      ...g,
      genreRows,
      platformRows,
      guides: relatedGuides,
      tags: g.tags || [],
      attributes: g.attributes || [],
    };
  }

  const guidesBySlug = {};
  for (const g of guides) {
    const slug = g.slug;
    if (!slug) continue;
    const gameSlug = g.gameSlug || g.game?.slug || "";
    const gameTitle =
      g.gameTitle ||
      games.find((x) => x.slug === gameSlug)?.title ||
      g.game?.title ||
      "";
    guidesBySlug[slug] = {
      id: g.id || slug,
      slug,
      title: g.title,
      summary: g.summary || "",
      difficulty: g.difficulty || "normal",
      content_kind: g.content_kind || g.category || "guide",
      category: g.category || g.content_kind || "guide",
      tags: Array.isArray(g.tags) ? g.tags : [],
      updated_at: g.updatedAt || g.updated_at || new Date().toISOString(),
      game: { slug: gameSlug, title: gameTitle },
      sections: Array.isArray(g.sections)
        ? g.sections.map((s, i) => ({
            position: s.position ?? i + 1,
            heading: s.heading || s.title || `Section ${i + 1}`,
            body: s.body || s.content || "",
          }))
        : g.body
          ? [{ position: 1, heading: "Isi", body: String(g.body) }]
          : [],
      relatedGames: (g.relatedGames || g.related_game_slugs || []).map((x) =>
        typeof x === "string" ? { slug: x } : { slug: x.slug, title: x.title },
      ),
      relatedCharacters: (g.relatedCharacters || []).map((x) =>
        typeof x === "string" ? { slug: x } : { slug: x.slug, name: x.name },
      ),
      relatedBosses: (g.relatedBosses || []).map((x) =>
        typeof x === "string" ? { slug: x } : { slug: x.slug, name: x.name },
      ),
      relatedStages: (g.relatedStages || []).map((x) =>
        typeof x === "string" ? { slug: x } : { slug: x.slug, name: x.name },
      ),
      relatedWeapons: (g.relatedWeapons || []).map((x) =>
        typeof x === "string" ? { slug: x } : { slug: x.slug, name: x.name },
      ),
      sources: (g.sources || []).map((s) =>
        typeof s === "string" ? { label: s } : { label: s.label || s.title || "Source", href: s.href, note: s.note },
      ),
    };
  }
  return { gamesBySlug, guidesBySlug };

}

// ——— SEARCH INDEX ———
function buildSearchIndex(games) {
  return games.map((g) => ({
    slug: g.slug,
    title: g.title,
    year: g.release_year,
    haystack: [g.title, g.developer, g.publisher, g.summary, ...g.genres, ...g.platforms]
      .join(" ")
      .toLowerCase(),
  }));
}

// ——— OPTIONAL PUBLIC API ENRICHMENT (build-time only) ———
async function optionalEnrichment(games) {
  const { spawnSync } = await import("node:child_process");
  const enrichScript = join(root, "scripts/walkthruism/enrich-external.mjs");
  const r = spawnSync(process.execPath, [enrichScript], {
    stdio: "inherit",
    env: process.env,
  });
  if (r.status && r.status !== 0) {
    console.log("[pipeline:enrich] enrichment failed — continuing with primary data (non-SPOF)");
    return games;
  }
  // Reload games from source if enrich wrote updates
  try {
    const raw = await readFile(join(sourceDir, "games.json"), "utf8");
    const parsed = JSON.parse(raw);
    const rows = Array.isArray(parsed) ? parsed : parsed.games;
    if (Array.isArray(rows) && rows.length) {
      console.log("[pipeline:enrich] reloaded", rows.length, "games after enrichment");
      return rows;
    }
  } catch {
    /* keep original */
  }
  return games;
}

// ——— EMIT STATIC DATASET ———
async function emit(games, genres, platforms, guides, gamesBySlug, guidesBySlug, searchIndex, stages) {
  await mkdir(generatedDir, { recursive: true });
  await mkdir(join(publicData, "chunks"), { recursive: true });
  await mkdir(sourceDir, { recursive: true });

  const byGenre = {};
  const byPlatform = {};
  for (const g of games) {
    for (const name of g.genres) (byGenre[name] ||= []).push(g.slug);
    for (const name of g.platforms) (byPlatform[name] ||= []).push(g.slug);
  }

  const stats = {
    games: games.length,
    guides: guides.length,
    genres: genres.length,
    platforms: platforms.length,
    generatedAt: new Date().toISOString(),
    datasetVersion: `jamstack-${games.length}g`,
    identity: "Global Video Game Database, Guide, Archive & Interactive Analysis Platform",
    pipeline: "ingest→validate→normalize→relations→index→static",
    ingestionSource: stages.source,
  };

  const catalog = {
    stats,
    genres,
    platforms,
    games,
    gamesBySlug,
    guides: guides.map((g) => ({
      slug: g.slug,
      title: g.title,
      summary: g.summary,
      difficulty: g.difficulty || "normal",
      content_kind: g.content_kind || "guide",
      gameTitle: g.gameTitle || g.game?.title || "",
      gameSlug: g.gameSlug || g.game?.slug || "",
    })),
    guidesBySlug,
    byGenre,
    byPlatform,
    searchIndex,
  };

  await writeFile(join(generatedDir, "catalog.json"), JSON.stringify(catalog));
  await writeFile(
    join(generatedDir, "catalog.ts"),
    `/* auto-generated by scripts/walkthruism/pipeline.mjs */\nimport catalog from "./catalog.json";\nexport default catalog;\nexport type WalkthruismCatalog = typeof catalog;\n`,
  );

  await writeFile(join(publicData, "games-list.json"), JSON.stringify(games));
  await writeFile(join(publicData, "guides-list.json"), JSON.stringify(catalog.guides));
  await writeFile(join(publicData, "search-index.json"), JSON.stringify(searchIndex));

  // Client Fuse index (bundled import path) — always sync with catalog
  const searchDir = join(root, "src/data/walkthruism/search");
  await mkdir(searchDir, { recursive: true });
  const fusePack = {
    meta: {
      documentCount: searchIndex.length,
      generatedAt: stats.generatedAt,
      visibility: "safe",
    },
    documents: searchIndex,
  };
  await writeFile(join(searchDir, "games-search-index.json"), JSON.stringify(fusePack));

  await writeFile(join(publicData, "by-genre.json"), JSON.stringify(byGenre));
  await writeFile(join(publicData, "by-platform.json"), JSON.stringify(byPlatform));
  await writeFile(join(publicData, "stats.json"), JSON.stringify(stats));
  await writeFile(join(publicData, "genres.json"), JSON.stringify(genres, null, 2));
  await writeFile(join(publicData, "platforms.json"), JSON.stringify(platforms, null, 2));
  await writeFile(join(sourceDir, "games.json"), JSON.stringify(games, null, 2) + "\n");

  // Search chunks for progressive load
  const chunks = {};
  for (const item of searchIndex) {
    const letter = (item.title[0] || "#").toUpperCase();
    const key = /[A-Z]/.test(letter) ? letter : "#";
    (chunks[key] ||= []).push(item);
  }
  for (const [letter, items] of Object.entries(chunks)) {
    await writeFile(join(publicData, "chunks", `search-${letter}.json`), JSON.stringify(items));
  }

  console.log(`[pipeline:emit] catalog + public data OK source=${stages.source}`);
  return stats;
}

async function main() {
  console.log("[pipeline] Jamstack hybrid — build-time only");
  const { gamesRaw, genres, platforms, guides, stages } = await ingest();
  validate(gamesRaw);
  let games = normalize(gamesRaw);
  games = await optionalEnrichment(games);
  const { gamesBySlug, guidesBySlug } = resolveRelations(games, genres, platforms, guides);
  const searchIndex = buildSearchIndex(games);
  console.log(`[pipeline:index] ${searchIndex.length} search docs`);
  const stats = await emit(games, genres, platforms, guides, gamesBySlug, guidesBySlug, searchIndex, stages);
  console.log(`[pipeline] DONE games=${stats.games} guides=${stats.guides} at ${stats.generatedAt}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
