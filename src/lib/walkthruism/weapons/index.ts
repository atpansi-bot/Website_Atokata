import { gameModuleRegistry, type WeaponEntity } from "../modules/game-module";

export type { WeaponEntity };

export function listWeaponsForGame(gameSlugOrId: string): WeaponEntity[] {
  const mod = gameModuleRegistry.get(gameSlugOrId);
  return mod?.entities?.weapons || [];
}

export function getWeapon(gameSlugOrId: string, weaponSlug: string): WeaponEntity | undefined {
  const weapons = listWeaponsForGame(gameSlugOrId);
  return weapons.find((w) => w.slug === weaponSlug || w.id === weaponSlug);
}

export function getAllWeapons(): Array<WeaponEntity & { gameSlug: string; gameTitle?: string }> {
  const list: Array<WeaponEntity & { gameSlug: string; gameTitle?: string }> = [];
  for (const mod of gameModuleRegistry.list()) {
    const weapons = mod.entities?.weapons || [];
    for (const w of weapons) {
      list.push({
        ...w,
        gameSlug: mod.gameSlug || mod.gameId,
        gameTitle: mod.title,
      });
    }
  }
  return list;
}
