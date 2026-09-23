#!/usr/bin/env node
/**
 * Traverse public/walkthruism/data and ensure all JSON files are compressed (minified)
 * without extraneous whitespace.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const targetDirs = [
  join(root, "public/walkthruism/data"),
  join(root, "src/data/walkthruism/generated"),
];

async function* getJsonFiles(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const res = join(dir, entry.name);
      if (entry.isDirectory()) {
        yield* getJsonFiles(res);
      } else if (entry.isFile() && entry.name.endsWith(".json")) {
        yield res;
      }
    }
  } catch {
    // directory might not exist yet
  }
}

async function compressAll() {
  let totalBefore = 0;
  let totalAfter = 0;
  let count = 0;

  for (const dir of targetDirs) {
    for await (const file of getJsonFiles(dir)) {
      const content = await readFile(file, "utf8");
      try {
        const parsed = JSON.parse(content);
        const minified = JSON.stringify(parsed);
        const beforeSize = Buffer.byteLength(content, "utf8");
        const afterSize = Buffer.byteLength(minified, "utf8");
        totalBefore += beforeSize;
        totalAfter += afterSize;
        count += 1;

        if (afterSize < beforeSize) {
          await writeFile(file, minified, "utf8");
        }
      } catch {
        // skip invalid json
      }
    }
  }

  const saved = totalBefore - totalAfter;
  const pct = totalBefore > 0 ? ((saved / totalBefore) * 100).toFixed(1) : "0.0";
  console.log(
    `[compress-json] Processed ${count} JSON files: ${(totalBefore / 1024).toFixed(1)} KB -> ${(totalAfter / 1024).toFixed(1)} KB (saved ${(saved / 1024).toFixed(1)} KB, -${pct}%)`,
  );
}

compressAll().catch((err) => {
  console.error("[compress-json] Error:", err);
  process.exit(1);
});
