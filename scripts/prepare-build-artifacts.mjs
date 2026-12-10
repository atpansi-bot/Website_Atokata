#!/usr/bin/env node
/**
 * PREPARE BUILD ARTIFACTS
 *
 * Ensures that the standard `dist/` output directory is properly populated
 * with all build artifacts for deployment artifact upload.
 *
 * Copies:
 * 1. Prerendered HTML pages & client bundles from Nitro/Vite output (.vercel/output/static or .output/public)
 * 2. Static public assets (data, images, manifests, icons)
 * 3. Server build artifacts if applicable
 *
 * Validates:
 * - dist/ is not empty
 * - At least one non-empty prerendered HTML route exists
 * - dist/assets/ contains JavaScript and CSS bundles
 *
 * Note: the shared root route is intentionally dynamic so host-aware routing
 * can select the correct product site. A root dist/index.html is not required.
 */

import { cp, mkdir, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { generateBuildObservabilityReport } from "./observability/build-logger.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const vercelStaticDir = join(root, ".vercel/output/static");
const nitroPublicDir = join(root, ".output/public");
const publicDir = join(root, "public");

async function collectFiles(dir) {
  if (!existsSync(dir)) return [];

  const files = [];
  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(path)));
    } else if (entry.isFile()) {
      files.push(path);
    }
  }

  return files;
}

async function prepareBuildArtifacts() {
  console.log("=================================================");
  console.log("📦 PREPARING BUILD ARTIFACTS FOR DEPLOYMENT");
  console.log("Ensuring dist/ is fully populated with valid output");
  console.log("=================================================");

  await mkdir(distDir, { recursive: true });

  // 1. Source resolution: prefer .vercel/output/static or .output/public.
  let primaryStaticSource = null;
  if (existsSync(vercelStaticDir)) {
    primaryStaticSource = vercelStaticDir;
  } else if (existsSync(nitroPublicDir)) {
    primaryStaticSource = nitroPublicDir;
  }

  if (primaryStaticSource) {
    console.log(`[prepare-artifacts] Copying static build from ${primaryStaticSource} -> dist/`);
    await cp(primaryStaticSource, distDir, { recursive: true, force: true });
  }

  // 2. Ensure all public directory assets exist in dist/ without overwriting
  // generated files.
  if (existsSync(publicDir)) {
    console.log(`[prepare-artifacts] Syncing public assets from ${publicDir} -> dist/`);
    await cp(publicDir, distDir, { recursive: true, force: false });
  }

  // 3. Validate the actual route output. The shared root route is dynamic by
  // design, so do not synthesize or require dist/index.html.
  const allFiles = await collectFiles(distDir);
  if (allFiles.length === 0) {
    throw new Error("Build artifacts are empty: dist/ contains 0 files.");
  }

  const htmlFiles = allFiles.filter((file) => /\.html?$/i.test(file));
  if (htmlFiles.length === 0) {
    throw new Error("No prerendered HTML routes were found in dist/.");
  }

  const validHtmlFiles = [];
  for (const file of htmlFiles) {
    const fileStats = await stat(file);
    if (fileStats.size > 500) validHtmlFiles.push(file);
  }
  if (validHtmlFiles.length === 0) {
    throw new Error("Prerendered HTML files are present, but none contains substantial page output.");
  }

  const assetsDir = join(distDir, "assets");
  const assetFiles = await collectFiles(assetsDir);
  const javascriptBundles = assetFiles.filter((file) => /\.(?:m?js)$/i.test(file));
  const cssBundles = assetFiles.filter((file) => /\.css$/i.test(file));

  if (javascriptBundles.length === 0) {
    throw new Error("dist/assets/ does not contain a JavaScript bundle.");
  }
  if (cssBundles.length === 0) {
    throw new Error("dist/assets/ does not contain a CSS bundle.");
  }

  console.log(`✔ [ARTIFACTS READY] Total files in dist/: ${allFiles.length}`);
  console.log(`✔ Prerendered HTML routes: ${htmlFiles.length} (${validHtmlFiles.length} with substantial content)`);
  console.log(`✔ JavaScript bundles: ${javascriptBundles.length}`);
  console.log(`✔ CSS bundles: ${cssBundles.length}`);
  console.log("✔ Build artifacts successfully verified in dist/\n");

  // 4. Generate and display build observability metrics.
  await generateBuildObservabilityReport({
    startTime: globalThis.__BUILD_START_TIME__ || Date.now() - 3000,
    validationSuccess: true,
  });
}

prepareBuildArtifacts().catch((err) => {
  console.error("❌ Error preparing build artifacts:", err);
  process.exit(1);
});
