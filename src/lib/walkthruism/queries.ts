/**
 * Walkthruism data access — static catalog only (no per-request SQL).
 * Pipeline: source → build script → public/walkthruism/data/*.json → CDN → user.
 */
import {
  filterGames,
  loadGameDetail,
  loadGamesList,
  loadGenres,
  loadGuideDetail,
  loadGuidesList,
  loadPlatforms,
  loadStats,
} from "./static-data";
import type {
  WtGameDetail,
  WtGameListItem,
  WtGenre,
  WtGuideDetail,
  WtPlatform,
  WtSearchFilters,
} from "./types";

export async function listGenres(): Promise<WtGenre[]> {
  return loadGenres();
}

export async function listPlatforms(): Promise<WtPlatform[]> {
  return loadPlatforms();
}

export async function searchGames(filters: WtSearchFilters): Promise<WtGameListItem[]> {
  const all = await loadGamesList();
  // Resolve genre/platform id → display name for filter matching
  const genres = await loadGenres();
  const platforms = await loadPlatforms();
  const genreName = filters.genre
    ? genres.find((g) => g.id === filters.genre)?.name ?? filters.genre
    : undefined;
  const platformName = filters.platform
    ? platforms.find((p) => p.id === filters.platform)?.name ?? filters.platform
    : undefined;
  return filterGames(all, {
    ...filters,
    genre: genreName,
    platform: platformName,
  });
}

export async function getGameBySlug(slug: string): Promise<WtGameDetail | null> {
  return loadGameDetail(slug);
}

export async function getGuideBySlug(slug: string): Promise<WtGuideDetail | null> {
  return loadGuideDetail(slug);
}

export async function listGuides(): Promise<
  {
    slug: string;
    title: string;
    summary: string;
    difficulty: string;
    content_kind: string;
    gameTitle: string;
    gameSlug: string;
  }[]
> {
  const list = await loadGuidesList();
  return list.map((g) => ({
    ...g,
    content_kind: g.content_kind ?? "guide",
  }));
}

export async function gamesByGenre(genreId: string): Promise<WtGameListItem[]> {
  return searchGames({ genre: genreId, sort: "title" });
}

export async function gamesByPlatform(platformId: string): Promise<WtGameListItem[]> {
  return searchGames({ platform: platformId, sort: "title" });
}

export async function stats(): Promise<{
  games: number;
  guides: number;
  genres: number;
  platforms: number;
}> {
  const s = await loadStats();
  return {
    games: s.games,
    guides: s.guides,
    genres: s.genres,
    platforms: s.platforms,
  };
}
