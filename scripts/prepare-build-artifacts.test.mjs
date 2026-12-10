import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function collectFiles(dir) {
  if (!existsSync(dir)) return [];

  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? collectFiles(path) : [path];
  });
}

test("Build Artifacts - prerendered routes and client assets are present", () => {
  const distDir = join(process.cwd(), "dist");
  assert.equal(existsSync(distDir), true, "dist directory must exist after build");

  const files = collectFiles(distDir);
  assert.ok(files.length > 0, "dist directory must not be empty");

  // The shared root route is intentionally dynamic for host-aware routing.
  // Validate prerendered product/content routes without requiring dist/index.html.
  const htmlFiles = files.filter((file) => /\.html?$/i.test(file));
  assert.ok(htmlFiles.length > 0, "dist must contain prerendered HTML routes");
  assert.ok(
    htmlFiles.some((file) => statSync(file).size > 500),
    "at least one prerendered HTML route must contain substantial page output",
  );

  const assetsDir = join(distDir, "assets");
  assert.equal(existsSync(assetsDir), true, "dist/assets must exist");

  const assetFiles = collectFiles(assetsDir);
  assert.ok(
    assetFiles.some((file) => /\.(?:m?js)$/i.test(file)),
    "dist/assets must contain a JavaScript bundle",
  );
  assert.ok(
    assetFiles.some((file) => /\.css$/i.test(file)),
    "dist/assets must contain a CSS bundle",
  );
});
