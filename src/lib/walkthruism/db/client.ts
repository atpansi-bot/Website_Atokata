/**
 * Global Game Database client — reads generated static datasets only.
 * Never hardcode game lists in UI components.
 */
import database from "@/data/walkthruism/db/database.json";
import type {
  Game,
  Publisher,
  Developer,
  Platform,
  Genre,
  Tag,
  Mode,
  Engine,
  Studio,
  Region,
  Language,
  Release,
  Version,
  Franchise,
  Series,
  GameRelation,
  GlobalDatabase,
} from "./schema";

const db = database as unknown as GlobalDatabase;

export function getDatabase(): GlobalDatabase {
  return db;
}

export function listGames(): Game[] {
  return db.games;
}

export function getGameBySlug(slug: string): Game | undefined {
  return db.games.find((g) => g.slug === slug);
}

/**
 * Loads game detail from normalized, per-game cached chunk: games/[slug].json
 */
export async function fetchGameBySlugAsync(slug: string): Promise<Game | undefined> {
  try {
    const { fetchGameDetail } = await import("@/lib/walkthruism/data-loader");
    const item = await fetchGameDetail<Game>(slug);
    if (item) return item;
  } catch {
    // Fallback to static in-memory db
  }
  return getGameBySlug(slug);
}

/**
 * Loads games chunk (e.g. 'a-m', 'm-z', '0-9', 'a-z') with caching.
 */
export async function fetchGamesChunkAsync(
  range: "a-m" | "m-z" | "0-9" | "a-z" = "a-z",
): Promise<Game[]> {
  try {
    const { fetchGamesChunk } = await import("@/lib/walkthruism/data-loader");
    const chunk = await fetchGamesChunk<Game>(range);
    if (chunk && chunk.length > 0) return chunk;
  } catch {
    // Fallback to local list
  }
  return listGames();
}

export function getGameById(id: string): Game | undefined {
  return db.games.find((g) => g.id === id);
}

export function listPublishers(): Publisher[] {
  return db.publishers;
}

export function listDevelopers(): Developer[] {
  return db.developers;
}

export function listPlatforms(): Platform[] {
  return db.platforms;
}

export function listGenres(): Genre[] {
  return db.genres;
}

export function listTags(): Tag[] {
  return db.tags;
}

export function listModes(): Mode[] {
  return db.modes;
}

export function listEngines(): Engine[] {
  return db.engines;
}

export function listStudios(): Studio[] {
  return db.studios;
}

export function listRegions(): Region[] {
  return db.regions;
}

export function listLanguages(): Language[] {
  return db.languages;
}

export function listReleasesForGame(gameId: string): Release[] {
  return db.releases.filter((r) => r.gameId === gameId);
}

export function listVersionsForGame(gameId: string): Version[] {
  return db.versions.filter((v) => v.gameId === gameId);
}

export function resolveGenreNames(game: Game): string[] {
  const map = new Map(db.genres.map((g) => [g.id, g.name]));
  return game.genreIds.map((id) => map.get(id) || id);
}

export function resolvePlatformNames(game: Game): string[] {
  const map = new Map(db.platforms.map((p) => [p.id, p.name]));
  return game.platformIds.map((id) => map.get(id) || id);
}

export function resolveDeveloperNames(game: Game): string[] {
  const map = new Map(db.developers.map((d) => [d.id, d.name]));
  return game.developerIds.map((id) => map.get(id) || id);
}

export function resolvePublisherNames(game: Game): string[] {
  const map = new Map(db.publishers.map((p) => [p.id, p.name]));
  return game.publisherIds.map((id) => map.get(id) || id);
}

/** Client-side filter — data already in memory from static import */
export function filterGames(opts: {
  q?: string;
  genreId?: string;
  platformId?: string;
  status?: string;
}): Game[] {
  let list = db.games;
  if (opts.status) list = list.filter((g) => g.status === opts.status);
  if (opts.genreId) list = list.filter((g) => g.genreIds.includes(opts.genreId!));
  if (opts.platformId) list = list.filter((g) => g.platformIds.includes(opts.platformId!));
  if (opts.q?.trim()) {
    const q = opts.q.trim().toLowerCase();
    list = list.filter((g) => {
      const hay = [
        g.title,
        ...(g.alternativeTitles || []),
        g.description || "",
        ...resolveDeveloperNames(g),
        ...resolvePublisherNames(g),
        ...resolveGenreNames(g),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }
  return list;
}

export function databaseStats() {
  return db.meta;
}

export function listFranchises(): Franchise[] {
  return (db as GlobalDatabase).franchises || [];
}

export function listSeries(): Series[] {
  return (db as GlobalDatabase).series || [];
}

export function listRelations(): GameRelation[] {
  return (db as GlobalDatabase).relations || [];
}
