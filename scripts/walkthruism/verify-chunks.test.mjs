import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

async function fileExists(relPath) {
  try {
    await access(join(root, relPath));
    return true;
  } catch {
    return false;
  }
}

async function readJsonFile(relPath) {
  const content = await readFile(join(root, relPath), "utf8");
  return JSON.parse(content);
}

describe("Walkthruism Data Size Optimization & Chunking", () => {
  it("generates games chunk files and manifest", async () => {
    assert.ok(await fileExists("public/walkthruism/data/games/manifest.json"));
    assert.ok(await fileExists("public/walkthruism/data/games/a-m.json"));
    assert.ok(await fileExists("public/walkthruism/data/games/m-z.json"));
    assert.ok(await fileExists("public/walkthruism/data/games/0-9.json"));
    assert.ok(await fileExists("public/walkthruism/data/games/a-z.json"));

    const manifest = await readJsonFile("public/walkthruism/data/games/manifest.json");
    assert.ok(typeof manifest.total === "number");
    assert.ok(manifest.chunks["a-m"]);
    assert.ok(manifest.chunks["m-z"]);
    assert.ok(manifest.chunks["a-z"]);

    const chunkAM = await readJsonFile("public/walkthruism/data/games/a-m.json");
    assert.ok(Array.isArray(chunkAM));

    const chunkAZ = await readJsonFile("public/walkthruism/data/games/a-z.json");
    assert.ok(Array.isArray(chunkAZ));
  });

  it("generates per-game characters chunk files and manifest", async () => {
    assert.ok(await fileExists("public/walkthruism/data/characters/manifest.json"));
    const manifest = await readJsonFile("public/walkthruism/data/characters/manifest.json");
    assert.ok(typeof manifest.totalCount === "number");
    assert.ok(typeof manifest.gamesCount === "number");

    // Check specific split character files
    assert.ok(await fileExists("public/walkthruism/data/characters/elden-ring.json"));
    const elden = await readJsonFile("public/walkthruism/data/characters/elden-ring.json");
    assert.equal(elden.gameId, "elden-ring");
    assert.ok(Array.isArray(elden.characters));
    assert.ok(elden.characters.some((c) => c.slug === "tarnished"));
  });

  it("generates per-game guides chunk directories and index", async () => {
    assert.ok(await fileExists("public/walkthruism/data/guides/manifest.json"));
    assert.ok(await fileExists("public/walkthruism/data/guides/elden-ring/index.json"));

    const manifest = await readJsonFile("public/walkthruism/data/guides/manifest.json");
    assert.ok(typeof manifest.total === "number");
    assert.ok(Array.isArray(manifest.games));
    assert.ok(manifest.games.includes("elden-ring"));

    const eldenGuides = await readJsonFile("public/walkthruism/data/guides/elden-ring/index.json");
    assert.ok(Array.isArray(eldenGuides));
    assert.ok(eldenGuides.some((g) => g.slug === "elden-ring-limgrave-opening"));
  });
});
