#!/usr/bin/env node
/**
 * Universal entity database skeleton.
 * Modules declare which kinds a game activates — no forced gacha schema.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = join(root, "src/data/walkthruism/universal");
const publicDir = join(root, "public/walkthruism/data/universal");

let games = [];
try {
  const cat = JSON.parse(
    await readFile(join(root, "src/data/walkthruism/generated/catalog.json"), "utf8"),
  );
  games = cat.games || [];
} catch {
  /* optional */
}

/** Default: core documentation entities only — not characters/weapons */
const CORE_KINDS = ["guide", "achievement", "version", "patch", "news", "dlc", "expansion"];

const modules = games.map((g) => ({
  gameId: String(g.id || g.slug),
  gameSlug: String(g.slug),
  enabledKinds: [...CORE_KINDS],
  label: "core",
  notes: "Default module — enable character/weapon/class/etc. only when data exists for this title.",
}));

// Optional per-game overrides from source file
try {
  const overrides = JSON.parse(
    await readFile(join(root, "src/data/walkthruism/source/game-modules.json"), "utf8"),
  );
  if (Array.isArray(overrides)) {
    for (const o of overrides) {
      const i = modules.findIndex((m) => m.gameSlug === o.gameSlug || m.gameId === o.gameId);
      if (i >= 0) modules[i] = { ...modules[i], ...o };
      else modules.push(o);
    }
  }
} catch {
  /* no overrides */
}

let entities = [];
try {
  const extra = JSON.parse(
    await readFile(join(root, "src/data/walkthruism/source/universal-entities.json"), "utf8"),
  );
  if (Array.isArray(extra)) entities = extra;
} catch {
  /* empty is valid */
}

let sourceUpdatedAt = new Date().toISOString();
try {
  const cat = JSON.parse(await readFile(join(root, "src/data/walkthruism/generated/catalog.json"), "utf8"));
  if (cat.stats?.sourceUpdatedAt) sourceUpdatedAt = cat.stats.sourceUpdatedAt;
  else if (cat.meta?.sourceUpdatedAt) sourceUpdatedAt = cat.meta.sourceUpdatedAt;
} catch {}

const now = new Date().toISOString();
const database = {
  meta: {
    generatedAt: now,
    sourceUpdatedAt,
    datasetVersion: `universal-db-${modules.length}m`,
    identity: "Walkthruism Universal Entity Database",
    moduleCount: modules.length,
    entityCount: entities.length,
  },
  modules,
  entities,
};

await mkdir(outDir, { recursive: true });
await mkdir(publicDir, { recursive: true });
await writeFile(join(outDir, "database.json"), JSON.stringify(database));
await writeFile(join(publicDir, "database.json"), JSON.stringify(database));
await writeFile(join(outDir, "modules.json"), JSON.stringify(modules, null, 2));
await writeFile(join(outDir, "entities.json"), JSON.stringify(entities, null, 2));

console.log(
  `[universal-db] modules=${modules.length} entities=${entities.length} (entities empty until source data added)`,
);
