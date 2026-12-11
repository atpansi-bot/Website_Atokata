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
import { createHash } from "node:crypto";
import { parseGuideMarkdown } from "./parse-guide-md.mjs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  saveValidatedSnapshot,
  loadValidatedSnapshot,
  writeFreshnessMetadata,
} from "./snapshot-manager.mjs";
import { validateDataIntegrity } from "./validate-data-integrity.mjs";
import { resolveGuideGameReference } from "./guide-relations.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = join(root, "src/data/walkthruism/source");
const generatedDir = join(root, "src/data/walkthruism/generated");
const publicData = join(root, "public/walkthruism/data");
const mdGuidesDir = join(root, "content/guides");

const SOURCE_FRESHNESS_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

function classifySourceFreshness(sourceUpdatedAt, now = new Date()) {
  if (!sourceUpdatedAt) return "unavailable";
  const timestamp = Date.parse(sourceUpdatedAt);
  if (!Number.isFinite(timestamp)) return "unavailable";
  const age = now.getTime() - timestamp;
  if (age < -5 * 60 * 1000) return "unavailable";
  return age <= SOURCE_FRESHNESS_WINDOW_MS ? "live" : "stale";
}
function createDatasetVersion({ games, genres, platforms, guides }) {
  const digest = createHash("sha256")
    .update(JSON.stringify({ games, genres, platforms, guides }))
    .digest("hex")
    .slice(0, 12);
  const now = new Date();
  const cycle = `${now.getUTCFullYear()}.${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${cycle}.${digest}`;
}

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

    const masterPath = join(root, "src/data/walkthruism/source.json");
    if ((!gamesRaw || !gamesRaw.length) && (await exists(masterPath))) {
      const master = await readJson(masterPath);
      if (Array.isArray(master.games) && master.games.length) {
        gamesRaw = master.games;
        stages.source = "master-source";
      }
    }
  }

  let isSnapshotFallback = false;
  let snapshotTimestamp = null;
  let snapshotWarning = null;

  if (!gamesRaw?.length) {
    console.warn("[pipeline] primary source unavailable — checking last-known-valid snapshot fallback");
    const snapshotRes = await loadValidatedSnapshot("pipeline ingest: upstream sources unavailable");
    if (snapshotRes?.games?.length) {
      gamesRaw = snapshotRes.games;
      stages.source = "snapshot-fallback";
      isSnapshotFallback = true;
      snapshotTimestamp = snapshotRes.freshness.snapshotTimestamp;
      snapshotWarning = snapshotRes.freshness.warning;
      console.log(`[pipeline] Loaded last validated snapshot from ${snapshotTimestamp} (${gamesRaw.length} games)`);
    } else {
      console.warn("[pipeline] no games and no valid snapshot — emitting empty catalog (never generating fictional data)");
      gamesRaw = [];
      stages.source = "none";
    }
  }

  stages.isSnapshotFallback = isSnapshotFallback;
  stages.snapshotTimestamp = snapshotTimestamp;
  stages.warning = snapshotWarning;

  let genres = [];
  let platforms = [];
  let guides = [];
  if (await exists(join(sourceDir, "genres.json"))) genres = await readJson(join(sourceDir, "genres.json"));
  if (await exists(join(sourceDir, "platforms.json"))) platforms = await readJson(join(sourceDir, "platforms.json"));
  if (await exists(join(sourceDir, "guides.json"))) guides = await readJson(join(sourceDir, "guides.json"));

  if (!guides.length && (await exists(join(publicData, "guides")))) {
    try {
      const gEntries = await readdir(join(publicData, "guides"), { withFileTypes: true });
      for (const ge of gEntries) {
        if (ge.isFile() && ge.name.endsWith(".json") && ge.name !== "manifest.json") {
          const parsed = await readJson(join(publicData, "guides", ge.name));
          if (parsed && parsed.slug && parsed.title) {
            guides.push(parsed);
          }
        }
      }
    } catch {
      // Ignore
    }
  }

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

  // Only publish a source timestamp when the source itself recorded one.
  // File mtimes are deliberately excluded because CI checkout times are not source update times.
  const recordedSourceDates = [];
  const addRecordedDate = (value) => {
    if (typeof value !== "string" || !value.trim()) return;
    const timestamp = Date.parse(value);
    if (Number.isFinite(timestamp)) recordedSourceDates.push(new Date(timestamp).toISOString());
  };

  for (const metadataPath of [
    join(sourceDir, "fetch-metadata.json"),
    join(sourceDir, "google-sheets-latest.json"),
  ]) {
    if (!(await exists(metadataPath))) continue;
    try {
      const metadata = await readJson(metadataPath);
      addRecordedDate(metadata.fetchedAt);
      addRecordedDate(metadata.updatedAt);
      addRecordedDate(metadata.syncedAt);
      addRecordedDate(metadata.metadata?.fetchedAt);
      addRecordedDate(metadata.metadata?.updatedAt);
      addRecordedDate(metadata.metadata?.syncedAt);
      // Fixture spreadsheet IDs are not production source evidence.
      if (metadata.metadata?.spreadsheetId && /test|example|placeholder/i.test(metadata.metadata.spreadsheetId)) recordedSourceDates.pop();
    } catch (error) {
      console.warn(`[pipeline:metadata] unable to read ${metadataPath}: ${error.message}`);
    }
  }

  for (const row of [...(gamesRaw || []), ...(guides || [])]) {
    addRecordedDate(row.updated_at);
    addRecordedDate(row.updatedAt);
    addRecordedDate(row.modifiedAt);
  }

  if (isSnapshotFallback) addRecordedDate(snapshotTimestamp);
  const sourceUpdatedAt = recordedSourceDates.length
    ? recordedSourceDates.sort().at(-1)
    : null;

  stages.sourceUpdatedAt = sourceUpdatedAt;
  stages.datasetVersion = createDatasetVersion({ games: gamesRaw || [], genres, platforms, guides });

  return { gamesRaw, genres, platforms, guides, stages };

}

// ——— VALIDATION ———
async function validate(gamesRaw, genres = [], platforms = [], guides = []) {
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

    const hasValue = (value) =>
      value !== undefined &&
      value !== null &&
      value !== "" &&
      (!Array.isArray(value) || value.length > 0);
    for (const field of ["developer", "publisher", "summary", "genres", "platforms", "status", "contentVisibility"]) {
      if (!hasValue(row[field])) errors.push(`${ctx} (${slug || id}): missing required field ${field}`);
    }

    if (id && seenId.has(id)) errors.push(`${ctx}: duplicate id ${id}`);
    if (slug && seenSlug.has(slug)) errors.push(`${ctx}: duplicate slug ${slug}`);
    if (id) seenId.add(id);
    if (slug) seenSlug.add(slug);
    const year = Number(row.release_year);
    if (!Number.isFinite(year) || year < 1970 || year > 2100) {
      errors.push(`${ctx} (${slug}): invalid release_year`);
    }
  });

  // Comprehensive Data Integrity check (IDs, slugs, foreign keys, enums, dates, ratings, platforms, formulas, orphans)
  const report = await validateDataIntegrity({
    games: gamesRaw,
    genres,
    platforms,
    guides,
  });

  if (!report.valid) {
    console.error(`[pipeline:validate] ❌ Data integrity failure (${report.issueCount} violations):`);
    for (const issue of report.issues.slice(0, 15)) {
      console.error(`  · [${issue.checkType.toUpperCase()}] ${issue.entity}:${issue.id} -> ${issue.message}`);
    }
    if (report.issues.length > 15) {
      console.error(`  · ... and ${report.issues.length - 15} more violations`);
    }
    fail(`data integrity validation failed (${report.issueCount} issues across datasets)`);
  }

  if (errors.length) {
    errors.slice(0, 20).forEach((e) => console.error("  ", e));
    if (errors.length > 20) console.error(`  … +${errors.length - 20} more`);
    fail(`validation failed (${errors.length} issues)`);
  }
  console.log(`[pipeline:validate] OK ${gamesRaw.length} games (data integrity passed)`);
}

// ——— NORMALIZATION ———
function normalize(gamesRaw, genres = [], platforms = []) {
  const genreIdMap = new Map((genres || []).map((x) => [x.id, x.name]));
  const platformIdMap = new Map((platforms || []).map((x) => [x.id, x.name]));

  return gamesRaw.map((row) => {
    const year = Number(row.release_year);
    const meta =
      row.metacritic === "" || row.metacritic == null || row.metacritic === undefined
        ? null
        : Number(row.metacritic);

    let rawGenres = row.genres;
    if ((!rawGenres || (Array.isArray(rawGenres) && !rawGenres.length)) && Array.isArray(row.genre_ids)) {
      rawGenres = row.genre_ids.map((id) => genreIdMap.get(id) || id);
    }
    let rawPlatforms = row.platforms;
    if ((!rawPlatforms || (Array.isArray(rawPlatforms) && !rawPlatforms.length)) && Array.isArray(row.platform_ids)) {
      rawPlatforms = row.platform_ids.map((id) => platformIdMap.get(id) || id);
    }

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
      genres: listField(rawGenres),
      platforms: listField(rawPlatforms),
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
    const gGenres = g.genres || [];
    const gPlatforms = g.platforms || [];
    const genreRows = gGenres
      .map((name) => genreByName.get(String(name).toLowerCase()) || genres.find((x) => x.id === String(name).toLowerCase()))
      .filter(Boolean)
      .map((x) => ({ id: x.id, name: x.name, description: x.description || "" }));
    const platformRows = gPlatforms
      .map((name) => platformByName.get(String(name).toLowerCase()) || platforms.find((x) => x.id === String(name).toLowerCase()))
      .filter(Boolean)
      .map((x) => ({ id: x.id, name: x.name, family: x.family || "" }));
    const relatedGuides = guides
      .filter((x) => resolveGuideGameReference(x, games).slug === g.slug)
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
    const gameReference = resolveGuideGameReference(g, games);
    const gameSlug = gameReference.slug;
    const gameTitle = g.gameTitle || gameReference.title || "";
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
  return games.map((g) => {
    const devs = g.developer ? [g.developer] : (Array.isArray(g.developers) ? g.developers : []);
    const pubs = g.publisher ? [g.publisher] : (Array.isArray(g.publishers) ? g.publishers : []);
    const genres = Array.isArray(g.genres) ? g.genres : [];
    const platforms = Array.isArray(g.platforms) ? g.platforms : [];
    const tags = Array.isArray(g.tags) ? g.tags : [];
    const studios = Array.isArray(g.studios) ? g.studios : [];
    const engines = Array.isArray(g.engines) ? g.engines : [];
    const languages = Array.isArray(g.languages) ? g.languages : [];
    const regions = Array.isArray(g.regions) ? g.regions : [];
    const alt = Array.isArray(g.alternativeTitles) ? g.alternativeTitles : [];
    const year = g.release_year ?? g.releaseYear ?? null;
    const desc = g.summary || g.description || "";
    const rating = g.metacritic ?? g.ratingScore ?? null;

    return {
      type: "game",
      id: g.id || g.slug,
      slug: g.slug,
      title: g.title,
      alternativeTitles: alt,
      developers: devs,
      publishers: pubs,
      studios,
      engines,
      genres,
      tags,
      platforms,
      languages,
      regions,
      description: desc,
      releaseYear: year,
      year: year,
      status: g.status || "released",
      ratingScore: rating,
      contentVisibility: g.contentVisibility || "safe",
      haystack: [g.title, ...devs, ...pubs, desc, ...genres, ...platforms]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    };
  });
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

  const isSnapshotFallback = Boolean(stages.isSnapshotFallback);
  const now = new Date().toISOString();
  const sourceUpdatedAt = stages.sourceUpdatedAt || null;
  const datasetVersion = stages.datasetVersion || createDatasetVersion({ games, genres, platforms, guides });

  const requiredGameFields = [
    "id", "slug", "title", "release_year", "developer", "publisher",
    "summary", "genres", "platforms", "status", "contentVisibility",
  ];
  const hasValue = (value) =>
    value !== undefined &&
    value !== null &&
    value !== "" &&
    (!Array.isArray(value) || value.length > 0);
  const fieldCoverage = Object.fromEntries(
    requiredGameFields.map((field) => {
      const present = games.filter((game) => hasValue(game[field])).length;
      return [field, {
        present,
        missing: games.length - present,
        percent: games.length ? Math.round((present / games.length) * 1000) / 10 : 0,
      }];
    }),
  );
  const completeGameRecords = games.filter((game) =>
    requiredGameFields.every((field) => hasValue(game[field])),
  ).length;
  const optionalCoverage = (fieldNames) => {
    const availableSlugs = games
      .filter((game) => fieldNames.some((field) => hasValue(game[field])))
      .map((game) => game.slug);
    return {
      available: availableSlugs.length,
      unavailable: games.length - availableSlugs.length,
      unavailableSlugs: games.filter((game) => !fieldNames.some((field) => hasValue(game[field]))).map((game) => game.slug),
    };
  };
  const dataQuality = {
    requiredFields: requiredGameFields,
    games: {
      total: games.length,
      completeRecords: completeGameRecords,
      incompleteRecords: games.length - completeGameRecords,
      completePercent: games.length ? Math.round((completeGameRecords / games.length) * 1000) / 10 : 0,
      fieldCoverage,
    },
    optionalFields: {
      releaseDate: {
        ...optionalCoverage(["release_date", "releaseDate"]),
        note: "A release year is recorded separately; a missing full release date is not inferred.",
      },
      engine: optionalCoverage(["engine", "engines"]),
      tags: optionalCoverage(["tags"]),
      description: {
        ...optionalCoverage(["description"]),
        note: "The required summary is kept separate from a longer description.",
      },
      alternativeTitles: optionalCoverage(["alternativeTitles", "alternative_titles"]),
      officialWebsite: optionalCoverage(["officialWebsite", "official_website", "website"]),
      metacritic: {
        ...optionalCoverage(["metacritic"]),
        note: "Missing third-party ratings remain null; they are never inferred or replaced with zero.",
      },
    },
    guides: {
      total: guides.length,
      withActionableSections: guides.filter((guide) => Array.isArray(guide.sections) && guide.sections.some((section) => String(section.body || "").trim().length > 0)).length,
      withReferences: guides.filter((guide) => Array.isArray(guide.sources) && guide.sources.some((source) => source.href)).length,
    },
  };

  const sourceFreshness = classifySourceFreshness(sourceUpdatedAt, new Date(now));
  const freshnessWarning = sourceFreshness === "stale"
    ? `The latest verifiable source update is ${sourceUpdatedAt}; it is older than the 14-day freshness window.`
    : sourceFreshness === "unavailable"
      ? "No verifiable upstream source update timestamp was recorded for this build."
      : null;

  const stats = {
    games: games.length,
    guides: guides.length,
    genres: genres.length,
    platforms: platforms.length,
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion,
    identity: "Structured Video Game Catalog & Guide Archive",
    pipeline: "ingest→validate→normalize→relations→index→static",
    ingestionSource: stages.source,
    freshness: isSnapshotFallback ? "snapshot-fallback" : sourceFreshness,
    freshnessWindowDays: 14,
    isSnapshotFallback,
    snapshotTimestamp: stages.snapshotTimestamp || null,
    sourceStatus: isSnapshotFallback ? "unavailable" : sourceFreshness === "live" ? "ok" : sourceFreshness === "stale" ? "stale" : "partial",
    warning: stages.warning || freshnessWarning,
    dataQuality,
  };

  const catalog = {
    meta: {
      generatedAt: stats.generatedAt,
      sourceUpdatedAt: stats.sourceUpdatedAt,
      datasetVersion: stats.datasetVersion,
      dataQuality: stats.dataQuality,
    },
    stats,
    genres,
    platforms,
    games,
    gamesBySlug,
    guides: guides.map((g) => {
      const game = resolveGuideGameReference(g, games);
      return {
        slug: g.slug,
        title: g.title,
        summary: g.summary,
        difficulty: g.difficulty || "normal",
        content_kind: g.content_kind || "guide",
        gameTitle: g.gameTitle || game.title || "",
        gameSlug: game.slug,
      };
    }),
    guidesBySlug,
    byGenre,
    byPlatform,
    searchIndex,
  };

  await writeFile(join(generatedDir, "catalog.json"), JSON.stringify(catalog));
  await writeFile(join(generatedDir, "data-quality.json"), JSON.stringify(dataQuality, null, 2) + "\n");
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
      generatedAt: stats.generatedAt,
      sourceUpdatedAt: stats.sourceUpdatedAt,
      datasetVersion: stats.datasetVersion,
      documentCount: searchIndex.length,
      visibility: "safe",
    },
    documents: searchIndex,
  };
  await writeFile(join(searchDir, "games-search-index.json"), JSON.stringify(fusePack));

  await writeFile(join(publicData, "by-genre.json"), JSON.stringify(byGenre));
  await writeFile(join(publicData, "by-platform.json"), JSON.stringify(byPlatform));
  await writeFile(join(publicData, "stats.json"), JSON.stringify(stats));
  await writeFile(join(publicData, "data-quality.json"), JSON.stringify(dataQuality, null, 2));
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

  // ——— DATA SIZE OPTIMIZATION: GAMES CHUNKING & SPLITTING ———
  const gamesDir = join(publicData, "games");
  await mkdir(gamesDir, { recursive: true });

  // 1. Normalized individual game files (per-game payload)
  for (const g of games) {
    const detail = gamesBySlug[g.slug] || g;
    await writeFile(join(gamesDir, `${g.slug}.json`), JSON.stringify(detail));
    if (g.id && g.id !== g.slug) {
      await writeFile(join(gamesDir, `${g.id}.json`), JSON.stringify(detail));
    }
  }

  // 2. Chunks: a-m.json, m-z.json, 0-9.json, a-z.json
  const chunkAM = [];
  const chunkMZ = [];
  const chunkNum = [];

  for (const g of games) {
    const ch = (g.slug[0] || g.title[0] || "").toLowerCase();
    if (ch >= "a" && ch <= "l") {
      chunkAM.push(g);
    } else if (ch >= "m" && ch <= "z") {
      chunkMZ.push(g);
    } else {
      chunkNum.push(g);
    }
  }

  await writeFile(join(gamesDir, "a-m.json"), JSON.stringify(chunkAM));
  await writeFile(join(gamesDir, "m-z.json"), JSON.stringify(chunkMZ));
  await writeFile(join(gamesDir, "0-9.json"), JSON.stringify(chunkNum));
  await writeFile(join(gamesDir, "a-z.json"), JSON.stringify(games));

  const gamesManifest = {
    total: games.length,
    generatedAt: stats.generatedAt,
    sourceUpdatedAt: stats.sourceUpdatedAt,
    datasetVersion: stats.datasetVersion,
    chunks: {
      "a-m": { count: chunkAM.length, file: "/walkthruism/data/games/a-m.json", range: "a-m" },
      "m-z": { count: chunkMZ.length, file: "/walkthruism/data/games/m-z.json", range: "m-z" },
      "0-9": { count: chunkNum.length, file: "/walkthruism/data/games/0-9.json", range: "0-9" },
      "a-z": { count: games.length, file: "/walkthruism/data/games/a-z.json", range: "a-z" },
    },
    updatedAt: stats.generatedAt,
  };
  await writeFile(join(gamesDir, "manifest.json"), JSON.stringify(gamesManifest));

  // ——— DATA SIZE OPTIMIZATION: GUIDES SPLITTING PER GAME (guides/game-id/...) ———
  const guidesDir = join(publicData, "guides");
  await mkdir(guidesDir, { recursive: true });

  const guidesByGameMap = {};
  for (const guide of guides) {
    const fullGuide = guidesBySlug[guide.slug] || guide;
    const gameSlug = guide.gameSlug || guide.game?.slug || "";
    const gameId = guide.game_id || guide.gameId || gameSlug;

    // Direct guide file for fast lookup: guides/[guide-slug].json
    await writeFile(join(guidesDir, `${guide.slug}.json`), JSON.stringify(fullGuide));

    if (gameId) {
      (guidesByGameMap[gameId] ||= []).push(fullGuide);
    }
    if (gameSlug && gameSlug !== gameId) {
      (guidesByGameMap[gameSlug] ||= []).push(fullGuide);
    }
  }

  // Write guides/game-id/index.json and guides/game-id/[guide-slug].json
  for (const [targetGame, gameGuides] of Object.entries(guidesByGameMap)) {
    const targetDir = join(guidesDir, targetGame);
    await mkdir(targetDir, { recursive: true });
    // Write index summary for that game
    const summaries = gameGuides.map((g) => ({
      id: g.id || g.slug,
      slug: g.slug,
      title: g.title,
      summary: g.summary,
      difficulty: g.difficulty || "normal",
      content_kind: g.content_kind || "guide",
      sectionsCount: Array.isArray(g.sections) ? g.sections.length : 0,
    }));
    await writeFile(join(targetDir, "index.json"), JSON.stringify(summaries));

    // Write full guide file inside game directory: guides/game-id/[guide-slug].json
    for (const g of gameGuides) {
      await writeFile(join(targetDir, `${g.slug}.json`), JSON.stringify(g));
    }
  }

  const guidesManifest = {
    total: guides.length,
    gamesCount: Object.keys(guidesByGameMap).length,
    games: Object.keys(guidesByGameMap),
    generatedAt: stats.generatedAt,
    sourceUpdatedAt: stats.sourceUpdatedAt,
    datasetVersion: stats.datasetVersion,
    updatedAt: stats.generatedAt,
  };
  await writeFile(join(guidesDir, "manifest.json"), JSON.stringify(guidesManifest));

  // Snapshot & Freshness Management:
  // If games are valid and not a fallback, save as last-known-valid snapshot.
  // If serving snapshot fallback, ensure freshness metadata is written with snapshotTimestamp and warning.
  if (!isSnapshotFallback && games.length > 0) {
    await saveValidatedSnapshot({
      games,
      guides,
      genres,
      platforms,
      source: stages.source,
      stages: {
        ...stages,
        sourceUpdatedAt: stats.sourceUpdatedAt,
        datasetVersion: stats.datasetVersion,
      },
    });
  } else if (isSnapshotFallback) {
    await writeFreshnessMetadata({
      generatedAt: now,
      sourceUpdatedAt: stats.sourceUpdatedAt,
      datasetVersion: stats.datasetVersion,
      freshness: "snapshot-fallback",
      isSnapshotFallback: true,
      sourceStatus: "unavailable",
      primarySource: "snapshot",
      lastCheckedAt: new Date().toISOString(),
      lastValidatedAt: stats.snapshotTimestamp || stats.generatedAt,
      snapshotTimestamp: stats.snapshotTimestamp || stats.generatedAt,
      itemCounts: {
        games: games.length,
        guides: guides.length,
        genres: genres.length,
        platforms: platforms.length,
        characters: 0,
      },
      warning: stats.warning || "Serving last validated dataset snapshot due to source unavailability.",
    });
  }

  console.log(`[pipeline:emit] catalog + public data OK source=${stages.source} freshness=${stats.freshness}`);
  return stats;
}

async function main() {
  console.log("[pipeline] Jamstack hybrid — build-time only");
  const { gamesRaw, genres, platforms, guides, stages } = await ingest();
  await validate(gamesRaw, genres, platforms, guides);
  const enrichedRaw = await optionalEnrichment(gamesRaw);
  let games = normalize(enrichedRaw, genres, platforms);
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
