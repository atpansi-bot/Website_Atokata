import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import {
  fetchCachedJson,
  clearDataCache,
  getCacheStats,
  fetchGamesChunk,
  fetchGameDetail,
  fetchGameCharacters,
  fetchGameGuides,
} from "./data-loader.ts";

describe("data-loader client cache and chunking", () => {
  beforeEach(() => {
    clearDataCache();
  });

  it("in-memory cache stores entries and deduplicates calls", async () => {
    let callCount = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url: RequestInfo | URL) => {
      callCount++;
      return new Response(JSON.stringify({ mock: "data", url: String(url) }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    try {
      const p1 = fetchCachedJson<{ mock: string }>("/test-url-1");
      const p2 = fetchCachedJson<{ mock: string }>("/test-url-1");
      const [res1, res2] = await Promise.all([p1, p2]);

      assert.equal(res1.mock, "data");
      assert.equal(res2.mock, "data");
      assert.equal(callCount, 1, "In-flight calls should be deduplicated to 1 fetch");

      // Second call from cache
      const res3 = await fetchCachedJson<{ mock: string }>("/test-url-1");
      assert.equal(res3.mock, "data");
      assert.equal(callCount, 1, "Cached call should not trigger another fetch");

      const stats = getCacheStats();
      assert.equal(stats.memoryEntries, 1);
      assert.equal(stats.inflightCount, 0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("fetchGamesChunk calls expected chunk URL", async () => {
    const originalFetch = globalThis.fetch;
    let fetchedUrl = "";
    globalThis.fetch = async (url: RequestInfo | URL) => {
      fetchedUrl = String(url);
      return new Response(JSON.stringify([{ slug: "elden-ring" }]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    try {
      const items = await fetchGamesChunk<{ slug: string }>("a-m");
      assert.equal(fetchedUrl, "/walkthruism/data/games/a-m.json");
      assert.equal(items.length, 1);
      assert.equal(items[0].slug, "elden-ring");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("fetchGameCharacters calls per-game split file", async () => {
    const originalFetch = globalThis.fetch;
    let fetchedUrl = "";
    globalThis.fetch = async (url: RequestInfo | URL) => {
      fetchedUrl = String(url);
      return new Response(
        JSON.stringify({
          gameId: "elden-ring",
          characters: [{ name: "Tarnished" }],
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    };

    try {
      const chars = await fetchGameCharacters<{ name: string }>("elden-ring");
      assert.equal(fetchedUrl, "/walkthruism/data/characters/elden-ring.json");
      assert.equal(chars.length, 1);
      assert.equal(chars[0].name, "Tarnished");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("fetchGameGuides calls per-game guides index", async () => {
    const originalFetch = globalThis.fetch;
    let fetchedUrl = "";
    globalThis.fetch = async (url: RequestInfo | URL) => {
      fetchedUrl = String(url);
      return new Response(
        JSON.stringify([{ slug: "limgrave-opening", title: "Limgrave Opening" }]),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    };

    try {
      const guides = await fetchGameGuides<{ slug: string }>("elden-ring");
      assert.equal(fetchedUrl, "/walkthruism/data/guides/elden-ring/index.json");
      assert.equal(guides.length, 1);
      assert.equal(guides[0].slug, "limgrave-opening");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("clearDataCache flushes in-memory cache", () => {
    clearDataCache();
    const stats = getCacheStats();
    assert.equal(stats.memoryEntries, 0);
    assert.equal(stats.inflightCount, 0);
  });
});
