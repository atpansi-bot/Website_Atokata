#!/usr/bin/env node
/**
 * Walkthruism static pipeline:
 *   source â†’ validate â†’ normalize â†’ relations â†’ derived â†’ search index â†’ JSON chunks
 * Output is CDN-friendly under public/walkthruism/data/ and a bundle for SSR import.
 * Runtime page views do not query a database.
 */
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPublic = join(root, "public", "walkthruism", "data");
const outGen = join(root, "src", "data", "walkthruism", "generated");

function ensureDir(p) {
  mkdirSync(p, { recursive: true });
}

function writeJson(path, data) {
  ensureDir(dirname(path));
  writeFileSync(path, JSON.stringify(data), "utf8");
}

/** @param {unknown} v */
function reqString(v, field) {
  if (typeof v !== "string" || !v.trim()) throw new Error(`Invalid ${field}`);
  return v.trim();
}

/** @param {unknown} v */
function reqInt(v, field) {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || !Number.isInteger(n)) throw new Error(`Invalid ${field}`);
  return n;
}

function validate(source) {
  const genres = source.genres ?? [];
  const platforms = source.platforms ?? [];
  const games = source.games ?? [];
  const guides = source.guides ?? [];
  const genreIds = new Set(genres.map((g) => g.id));
  const platformIds = new Set(platforms.map((p) => p.id));
  ¶»§q«^