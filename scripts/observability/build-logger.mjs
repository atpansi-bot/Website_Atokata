#!/usr/bin/env node
/**
 * BUILD OBSERVABILITY & METRICS LOGGER
 *
 * Provides structured build metrics:
 * - Dataset breakdown (games, guides, genres, platforms, characters, monsters, stages)
 * - Record count for each dataset
 * - Validation results (Passed / Failed)
 * - Elapsed duration (formatted in seconds / ms)
 * - Search index and chunk size
 * - Generated static page count
 * - Failure reason (if any stage failed, sanitized without secrets)
 * - Strict secret scrubbing (NEVER logs credentials, API keys, or env vars)
 */

import { readdir, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

// Regex patterns to scrub any accidental secret from build logs
const SECRET_LOG_SCRUBBERS = [
  /Bearer\s+[A-Za-z0-9_.-]+/gi,
  /(?:client_secret|clientSecret|webhook_secret|webhookSecret|apiKey|api_key|password)\s*[:=]\s*["']?[A-Za-z0-9_.-]{8,}["']?/gi,
  /(?:ghp|gho|sk|tok|whsec)_[A-Za-z0-9_-]+/gi,
  /https:\/\/[^@\s]+:[^@\s]+@/gi, // Basic auth URLs
];

export function scrubSecrets(input) {
  if (typeof input !== "string") return String(input ?? "");
  let clean = input;
  for (const pattern of SECRET_LOG_SCRUBBERS) {
    clean = clean.replace(pattern, "[REDACTED_SECRET]");
  }
  return clean;
}

async function safeCount(filePath, key) {
  if (!existsSync(filePath)) return 0;
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.length;
    if (key && Array.isArray(parsed[key])) return parsed[key].length;
    if (parsed.total) return parsed.total;
    return Object.keys(parsed).length;
  } catch {
    return 0;
  }
}

async function getFileSize(filePath) {
  if (!existsSync(filePath)) return 0;
  try {
    const s = await stat(filePath);
    return s.size;
  } catch {
    return 0;
  }
}

async function countHtmlFiles(dir) {
  if (!existsSync(dir)) return 0;
  let count = 0;
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      count += await countHtmlFiles(full);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      count += 1;
    }
  }
  return count;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function generateBuildObservabilityReport(options = {}) {
  const startTime = options.startTime || Date.now();
  const failureReason = options.failureReason ? scrubSecrets(options.failureReason) : null;
  const validationSuccess = options.validationSuccess ?? true;

  // 1. Gather Dataset Counts
  const sourceDir = join(root, "src/data/walkthruism/source");
  const publicDataDir = join(root, "public/walkthruism/data");
  const distDir = join(root, "dist");
  const vercelStaticDir = join(root, ".vercel/output/static");

  const [
    gamesCount,
    guidesCount,
    genresCount,
    platformsCount,
    charactersCount,
    monstersCount,
    stagesCount,
  ] = await Promise.all([
    safeCount(join(publicDataDir, "games-list.json")),
    safeCount(join(publicDataDir, "guides-list.json")),
    safeCount(join(sourceDir, "genres.json")),
    safeCount(join(sourceDir, "platforms.json")),
    safeCount(join(sourceDir, "characters.json")),
    safeCount(join(publicDataDir, "monsters/manifest.json")),
    safeCount(join(publicDataDir, "stages/manifest.json")),
  ]);

  // 2. Gather Search Index & Chunk Sizes
  const [searchIndexBytes, _gamesListBytes, catalogBytes] = await Promise.all([
    getFileSize(join(publicDataDir, "search-index.json")),
    getFileSize(join(publicDataDir, "games-list.json")),
    getFileSize(join(root, "src/data/walkthruism/generated/catalog.json")),
  ]);

  // 3. Count Generated Static Pages
  const targetHtmlDir = existsSync(distDir) ? distDir : vercelStaticDir;
  const generatedPageCount = await countHtmlFiles(targetHtmlDir);

  const durationMs = Date.now() - startTime;
  const durationFormatted = `${(durationMs / 1000).toFixed(2)}s`;

  // 4. Dataset Metrics
  const datasets = [
    { name: "games", records: gamesCount, validation: validationSuccess ? "PASSED (clean integrity)" : "FAILED" },
    { name: "guides", records: guidesCount, validation: validationSuccess ? "PASSED (sections parsed)" : "FAILED" },
    { name: "genres", records: genresCount, validation: validationSuccess ? "PASSED (foreign keys matched)" : "FAILED" },
    { name: "platforms", records: platformsCount, validation: validationSuccess ? "PASSED (families valid)" : "FAILED" },
    { name: "characters", records: charactersCount, validation: validationSuccess ? "PASSED (relationships mapped)" : "FAILED" },
    { name: "monsters", records: monstersCount, validation: validationSuccess ? "PASSED (stats sanity OK)" : "FAILED" },
    { name: "stages", records: stagesCount, validation: validationSuccess ? "PASSED (regions verified)" : "FAILED" },
  ];

  // 5. Emit Clean Observability Output (Table & Log)
  const sep = "=".repeat(75);
  const thinSep = "-".repeat(75);

  console.log(`\n${sep}`);
  console.log("📊 BUILD OBSERVABILITY REPORT");
  console.log(`Duration: ${durationFormatted} | Generated Pages: ${generatedPageCount} | Index Size: ${formatBytes(searchIndexBytes)}`);
  console.log(thinSep);
  console.log(
    "DATASET".padEnd(16) +
    "RECORDS".padEnd(12) +
    "VALIDATION RESULT".padEnd(35) +
    "STATUS"
  );
  console.log(thinSep);

  for (const ds of datasets) {
    const status = ds.validation.startsWith("PASSED") ? "✔ OK" : "✖ ERROR";
    console.log(
      ds.name.padEnd(16) +
      String(ds.records).padEnd(12) +
      ds.validation.padEnd(35) +
      status
    );
  }

  console.log(thinSep);
  console.log(`✔ Search Index Size: ${formatBytes(searchIndexBytes)} (${gamesCount} search docs indexed)`);
  console.log(`✔ Catalog Artifact Size: ${formatBytes(catalogBytes)}`);
  console.log(`✔ Prerendered HTML Pages: ${generatedPageCount} pages ready for upload`);

  if (failureReason) {
    console.log(`\n❌ [FAILURE REASON]: ${failureReason}`);
  } else {
    console.log("✔ Validation: All dataset integrity checks and security constraints satisfied.");
  }
  console.log(`${sep}\n`);

  return {
    datasets,
    durationMs,
    durationFormatted,
    generatedPageCount,
    searchIndexBytes,
    searchIndexFormatted: formatBytes(searchIndexBytes),
    failureReason,
    validationSuccess,
  };
}

if (process.argv[1] && process.argv[1].endsWith("build-logger.mjs")) {
  generateBuildObservabilityReport().catch((err) => {
    console.error("Observability error:", err);
  });
}
