import type { Character, CharacterDatabase } from "./schema";
import database from "@/data/walkthruism/characters/database.json";
import { hasCapability, resolveCapabilities } from "@/lib/walkthruism/capabilities";
import { getModuleForGame } from "@/lib/walkthruism/universal";

const db = database as unknown as CharacterDatabase;

export function getCharacterDatabase(): CharacterDatabase {
  return db;
}

export function listAllCharacters(): Character[] {
  return db.characters || [];
}

export function listCharactersForGame(gameSlugOrId: string): Character[] {
  return (db.characters || []).filter(
    (c) => c.gameSlug === gameSlugOrId || c.gameId === gameSlugOrId,
  );
}

/**
 * High-performance asynchronous split chunk loader.
 * Loads characters/[game-id].json with multi-tier caching (memory + session) and deduplication.
 */
export async function fetchCharactersForGameAsync(gameSlugOrId: string): Promise<Character[]> {
  try {
    const { fetchGameCharacters } = await import("@/lib/walkthruism/data-loader");
    const list = await fetchGameCharacters<Character>(gameSlugOrId);
    if (list && list.length > 0) return list;
  } catch {
    // Fallback to static bundled database
  }
  return listCharactersForGame(gameSlugOrId);
}

export function getCharacter(gameSlug: string, characterSlug: string): Character | undefined {
  return (db.characters || []).find(
    (c) => c.gameSlug === gameSlug && c.slug === characterSlug,
  );
}

/** Only return roster if the game capability allows characters — else empty. */
export function listCharactersIfCapable(gameSlugOrId: string): Character[] {
  const mod = getModuleForGame(gameSlugOrId);
  const caps = resolveCapabilities({ module: mod });
  if (!hasCapability(caps, "hasCharacters")) return [];
  return listCharactersForGame(gameSlugOrId);
}
