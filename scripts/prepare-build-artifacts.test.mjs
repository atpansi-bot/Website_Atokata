import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

test("Build Artifacts - dist directory is present and valid", () => {
  const distDir = join(process.cwd(), "dist");
  assert.equal(existsSync(distDir), true, "dist directory must exist after build");

  const files = readdirSync(distDir);
  assert.ok(files.length > 0, "dist directory must not be empty");

  const indexPath = join(distDir, "index.html");
  assert.equal(existsSync(indexPath), true, "dist/index.html must exist");

  const indexStats = statSync(indexPath);
  assert.ok(indexStats.size > 500, "dist/index.html must have substantial content");

  const assetsDir = join(distDir, "assets");
  assert.equal(existsSync(assetsDir), true, "dist/assets must exist");
  const assetFiles = readdirSync(assetsDir);
  assert.ok(assetFiles.length > 0, "dist/assets must contain JS/CSS bundles");
});
