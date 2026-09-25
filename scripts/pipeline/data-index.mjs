#!/usr/bin/env node
/**
 * PIPELINE STAGE: DATA INDEX
 *
 * Generates:
 * 1. Full-text search inverted index (public/walkthruism/data/search/search-index.json)
 * 2. Static dataset chunks for performant client-side loading
 * 3. Chunk manifests (public/walkthruism/data/chunks/manifest.json)
 */

import { spawn } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const searchIndexScript = join(root, "scripts/walkthruism/build-search-index.mjs");
const pipelineScript = join(root, "scripts/walkthruism/pipeline.mjs");

console.log("=================================================");
console.log("🔍 PIPELINE: DATA INDEX");
console.log("Generating full-text search index & client chunks");
console.log("=================================================");

function runScript(scriptPath) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath], {
      stdio: "inherit",
      cwd: root,
    });
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Script ${scriptPath} exited with code ${code}`));
    });
  });
}

async function runDataIndex() {
  await runScript(searchIndexScript);
  await runScript(pipelineScript);
  console.log("✔ [DATA INDEX SUCCESS] Search index and chunk files generated successfully.\n");
}

runDataIndex().catch((err) => {
  console.error("[data:index] Fatal error:", err);
  process.exit(1);
});
