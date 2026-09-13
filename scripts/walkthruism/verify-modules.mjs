#!/usr/bin/env node
/**
 * Fail the build early if required Walkthruism modules were not committed.
 * Prevents cryptic Rolldown "failed to resolve import" on Vercel.
 */
import { access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

const required = [
  "src/lib/walkthruism/universal/index.ts",
  "src/lib/walkthruism/universal/client.ts",
  "src/data/walkthruism/universal/database.json",
  "src/lib/walkthruism/capabilities.ts",
  "src/lib/walkthruism/characters/index.ts",
  "src/data/walkthruism/characters/database.json",
  "src/lib/walkthruism/monsters/index.ts",
  "src/data/walkthruism/monsters/database.json",
  "src/lib/walkthruism/stages/index.ts",
  "src/data/walkthruism/stages/database.json",
  "src/lib/walkthruism/updates/index.ts",
  "src/data/walkthruism/updates/database.json",
  "src/lib/walkthruism/releases-tracker/index.ts",
  "src/data/walkthruism/releases-tracker/database.json",
  "src/lib/walkthruism/currency/index.ts",
  "src/data/walkthruism/currency/database.json",
  "src/lib/walkthruism/formula/index.ts",
];

const missing = [];
for (const rel of required) {
  try {
    await access(join(root, rel));
  } catch {
    missing.push(rel);
  }
}

if (missing.length) {
  console.error("[walkthruism:verify] MISSING modules — commit these paths before deploy:");
  for (const m of missing) console.error("  -", m);
  process.exit(1);
}

console.log("[walkthruism:verify] OK", required.length, "paths");
