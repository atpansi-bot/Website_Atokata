#!/usr/bin/env node
/**
 * SEARCH INDEX generation (build-time only)
 *
 * Emits compact indexes â€” never the full relational database â€” for browser search:
 *   games-index.json
 *   characters-index.json
 *   weapons-index.json
 *   guides-index.json
 *   global-index.json   (manifest + optional tiny cross-type entries)
 *
 * Chunking: when a type exceeds CHUNK_THRESHOLD, split by first letter under
 *   public/walkthruism/data/search/chunks/{type}/
 *
 * Client must lazy-load only the type (and letter) needed.
 */
import { readFile, writeFile, mkdir, readdir, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const dbPath = join(root, "src/data/walkthruism/db/database.json");
const catalogPath = join(root, "src/data/walkthruism/generated/catalog.json");
const sourceGuides = join(root, "src/data/walkthruism/source/guides.json");
const charactersDir = join(root, "src/data/walkthruism/characters");
const universalDir = join(root, "src/data/walkthruism/universal");
const outSearch = join(root, "src/data/walkthruism/search");
const publicSearch = join(root, "public/walkthruism/data/search");
const publicData = join(root, "public/walkthruism/data");

const CHUNK_THRESHOLD = 80; // documents per type before letter-chunking

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async fun¶»§q«^