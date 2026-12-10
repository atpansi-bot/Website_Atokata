import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function collectFiles(dirPath) {
  const entries = readdirSync(dirPath, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }

  return results;
}

test("Build Artifacts - dist directory is present and valid", () => {
  const distDir = join(process.cwd(), "dist");
  assert.equal(existsSync(distDir), true, "dist directory must exist after build");

  const topLevelFiles = readdirSync(distDir);
  assert.ok(topLevelFiles.length > 0, "dist directory must not be empty");

  // Root dist/index.html sengaja tidak di-prerender demi host routing multi-domain;
  // pastikan minimal ada satu file HTML prerender dengan konten yang valid.
  const allFiles = collectFiles(distDir);
  const htmlFiles = allFiles.filter(
    (filePath) => filePath.endsWith(".html") && !filePath.endsWith(`${join("dist", "index.html")}`)
  );
  assert.ok(htmlFiles.length > 0, "at least one prerendered HTML page must exist in dist");
  assert.ok(
    htmlFiles.some((filePath) => statSync(filePath).size > 500),
    "prerendered HTML page must have substantial content"
  );

  const assetsDir = join(distDir, "assets");
  assert.equal(existsSync(assetsDir), true, "dist/assets must exist");

  const assetFiles = readdirSync(assetsDir);
  assert.ok(assetFiles.length > 0, "dist/assets must contain build assets");
  assert.ok(
    assetFiles.some((fileName) => fileName.endsWith(".js") || fileName.endsWith(".css")),
    "dist/assets must contain JS or CSS bundles"
  );
});
