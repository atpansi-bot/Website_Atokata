#!/usr/bin/env node
/**
 * Emit public static lists from generated catalog.
 * Empty catalog (0 games) is valid while the site is under construction.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

async function main() {
  console.log("[walkthruism:ensure] start");
  const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
  const dataRoot = join(root, "public/walkthruism/data");
  const catalogPath = join(root, "src/data/walkthruism/generated/catalog.json");
  console.log("[walkthruism:ensure] catalog", catalogPath);
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  const games = Array.isArray(catalog.games) ? catalog.games : [];
  const guides = Array.isArray(catalog.guides) ? catalog.guides : [];

  if (!games.length) {
    console.warn(
      "[walkthruism:ensure] catalog has 0 games — writing empty public lists (under construction)",
    );
  }

  await mkdir(join(dataRoot, "chunks"), { recursive: true });
  await writeFile(join(dataRoot, "games-list.json"), JSON.stringify(games));
  await writeFile(join(dataRoot, "guides-list.json"), JSON.stringify(guides));
  await writeFile(join(dataRoot, "search-index.json"), JSON.stringify(catalog.searchIndex || []));
  await writeFile(join(dataRoot, "by-genre.json"), JSON.stringify(catalog.byGenre || {}));
  await writeFile(join(dataRoot, "by-platform.json"), JSON.stringify(catalog.byPlatform || {}));
  await writeFile(
    join(dataRoot, "stats.json"),
    JSON.stringify(
      catalog.stats || {
        games: games.length,
        guides: guides.length,
        genres: (catalog.genres || []).length,
        platforms: (catalog.platforms || []).length,
      },
    ),
  );
  await writeFile(join(dataRoot, "genres.json"), JSON.stringify(catalog.genres || [], null, 2));
  await writeFile(join(dataRoot, "platforms.json"), JSON.stringify(catalog.platforms || [], null, 2));
  console.log(`[walkthruism:ensure] OK games=${games.length} guides=${guides.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
