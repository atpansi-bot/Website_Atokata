#!/usr/bin/env node
/**
 * PIPELINE STAGE: DATA VALIDATE
 *
 * Runs full pre-build data integrity verification:
 * - Duplicate IDs and Slugs
 * - Foreign key constraints across genres, platforms, characters, guides
 * - Valid enums (status, visibility, difficulty)
 * - Valid dates & calendar rollovers
 * - Valid ratings & metacritic ranges
 * - Malformed formulas & calculator logic sanity
 * - Orphan records detection
 *
 * FAILS BUILD (exit 1) if any issues are detected.
 */

import { spawn } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const validatorScript = join(root, "scripts/walkthruism/validate-data-integrity.mjs");

console.log("=================================================");
console.log("🛡️ PIPELINE: DATA VALIDATE");
console.log("Running comprehensive data integrity verification");
console.log("=================================================");

const child = spawn(process.execPath, [validatorScript], {
  stdio: "inherit",
  cwd: root,
});

child.on("close", (code) => {
  if (code !== 0) {
    console.error(`\n❌ [DATA VALIDATE FAILURE] Validator exited with code ${code}. Build aborted.`);
    process.exit(code || 1);
  }
  console.log("✔ [DATA VALIDATE SUCCESS] All datasets passed data integrity check.\n");
  process.exit(0);
});
