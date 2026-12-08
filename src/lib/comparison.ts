/**
 * DYNAMIC ENTITY COMPARISON ENGINE
 *
 * Supports dynamic side-by-side comparison for:
 * - Game vs Game
 * - Character vs Character
 * - Weapon vs Weapon
 */

import { getResolvedGame, getResolvedCharacter, getResolvedWeapon, listAllCharacters, listAllWeapons } from "./games/entities.ts";
import { games as mainGames } from "../data/games.ts";
import type { CompareAttribute, CompareEntityHeader } from "../components/common/compare-panel.tsx";

export type ComparisonType = "game" | "character" | "weapon";

export interface ComparisonResult {
  type: ComparisonType;
  entityA: CompareEntityHeader;
  entityB: CompareEntityHeader;
  attributes: CompareAttribute[];
}

export function listGameComparisonOptions(): Array<{ value: string; label: string }> {
  return mainGames.map((g) => ({
    value: g.slug,
    label: `${g.title} (${g.year})`,
  }));
}

export function listCharacterComparisonOptions(): Array<{ value: string; label: string }> {
  return listAllCharacters().map((c) => ({
    value: c.slug,
    label: `${c.name} — ${c.gameTitle}`,
  }));
}

export function listWeaponComparisonOptions(): Array<{ value: string; label: string }> {
  return listAllWeapons().map((w) => ({
    value: w.slug,
    label: `${w.name} (${w.type}) — ${w.gameTitle}`,
  }));
}

/**
 * Compare two games dynamically
 */
export function compareGames(slugA: string, slugB: string): ComparisonResult | null {
  const a = getResolvedGame(slugA);
  const b = getResolvedGame(slugB);

  if (!a || !b) return null;

  const scoreA = a.rating?.score ?? 0;
  const scoreB = b.rating?.score ?? 0;

  const attributes: CompareAttribute[] = [
    {
      label: "Tahun Rilis",
      valueA: a.year ?? "—",
      valueB: b.year ?? "—",
      winner: "none",
    },
    {
      label: "Skor Rating / Gameplay",
      valueA: a.rating?.score ? `${a.rating.score} / 100` : "—",
      valueB: b.rating?.score ? `${b.rating.score} / 100` : "—",
      winner: scoreA > scoreB ? "a" : scoreB > scoreA ? "b" : scoreA && scoreB ? "tie" : "none",
      note: "Berdasarkan penilaian gameplay dan review",
    },
    {
      label: "Studio / Developer",
      valueA: a.developer,
      valueB: b.developer,
      winner: "none",
    },
    {
      label: "Publisher",
      valueA: a.publisher,
      valueB: b.publisher,
      winner: "none",
    },
    {
      label: "Platform Tersedia",
      valueA: a.platforms.join(", "),
      valueB: b.platforms.join(", "),
      winner: a.platforms.length > b.platforms.length ? "a" : b.platforms.length > a.platforms.length ? "b" : "tie",
      note: `${a.platforms.length} platform vs ${b.platforms.length} platform`,
    },
    {
      label: "Genre Inti",
      valueA: a.genres.join(", "),
      valueB: b.genres.join(", "),
      winner: "none",
    },
    {
      label: "Panduan & Walkthrough",
      valueA: `${a.guides.length} Panduan`,
      valueB: `${b.guides.length} Panduan`,
      winner: a.guides.length > b.guides.length ? "a" : b.guides.length > a.guides.length ? "b" : "none",
    },
    {
      label: "Pembaruan & Patch",
      valueA: `${a.updates.length} Catatan`,
      valueB: `${b.updates.length} Catatan`,
      winner: a.updates.length > b.updates.length ? "a" : b.updates.length > a.updates.length ? "b" : "none",
    },
    {
      label: "DLC / Ekspansi",
      valueA: a.dlc.length > 0 ? `${a.dlc.length} Konten Tambahan` : "Tidak ada",
      valueB: b.dlc.length > 0 ? `${b.dlc.length} Konten Tambahan` : "Tidak ada",
      winner: a.dlc.length > b.dlc.length ? "a" : b.dlc.length > a.dlc.length ? "b" : "none",
    },
  ];

  return {
    type: "game",
    entityA: {
      title: a.title,
      subtitle: `${a.developer} · ${a.year || ""}`,
      href: `/games/${a.slug}`,
      statsSummary: a.rating?.score ? `Rating: ${a.rating.score}/100` : undefined,
    },
    entityB: {
      title: b.title,
      subtitle: `${b.developer} · ${b.year || ""}`,
      href: `/games/${b.slug}`,
      statsSummary: b.rating?.score ? `Rating: ${b.rating.score}/100` : undefined,
    },
    attributes,
  };
}

/**
 * Compare two characters dynamically
 */
export function compareCharacters(slugA: string, slugB: string): ComparisonResult | null {
  const a = getResolvedCharacter(slugA);
  const b = getResolvedCharacter(slugB);

  if (!a || !b) return null;

  const attributes: CompareAttribute[] = [
    {
      label: "Game Asal",
      valueA: a.gameTitle,
      valueB: b.gameTitle,
      winner: "none",
    },
    {
      label: "Role Pertarungan",
      valueA: a.role,
      valueB: b.role,
      winner: "none",
    },
    {
      label: "Elemen / Afinitas",
      valueA: a.element || "Fisik / Standar",
      valueB: b.element || "Fisik / Standar",
      winner: "none",
    },
    {
      label: "Senjata Utama",
      valueA: a.weaponSummary || a.weapons.map((w) => w.name).join(", ") || "—",
      valueB: b.weaponSummary || b.weapons.map((w) => w.name).join(", ") || "—",
      winner: "none",
    },
    {
      label: "Jumlah Senjata Terkait",
      valueA: `${a.weapons.length} Senjata`,
      valueB: `${b.weapons.length} Senjata`,
      winner: a.weapons.length > b.weapons.length ? "a" : b.weapons.length > a.weapons.length ? "b" : "tie",
    },
    {
      label: "Rekomendasi Build",
      valueA: `${a.builds.length} Variasi Build`,
      valueB: `${b.builds.length} Variasi Build`,
      winner: a.builds.length > b.builds.length ? "a" : b.builds.length > a.builds.length ? "b" : "tie",
    },
    {
      label: "Material Upgrade",
      valueA: a.materials.map((m) => `${m.name}${m.quantity ? ` (${m.quantity})` : ""}`).join(", ") || "—",
      valueB: b.materials.map((m) => `${m.name}${m.quantity ? ` (${m.quantity})` : ""}`).join(", ") || "—",
      winner: "none",
    },
    {
      label: "Boss yang Dihadapi",
      valueA: a.bosses.map((boss) => boss.name).join(", ") || "—",
      valueB: b.bosses.map((boss) => boss.name).join(", ") || "—",
      winner: "none",
    },
  ];

  return {
    type: "character",
    entityA: {
      title: a.name,
      subtitle: `${a.gameTitle} · ${a.role}`,
      href: `/characters/${a.slug}`,
      statsSummary: a.element ? `Elemen: ${a.element}` : undefined,
    },
    entityB: {
      title: b.name,
      subtitle: `${b.gameTitle} · ${b.role}`,
      href: `/characters/${b.slug}`,
      statsSummary: b.element ? `Elemen: ${b.element}` : undefined,
    },
    attributes,
  };
}

/**
 * Compare two weapons dynamically
 */
export function compareWeapons(slugA: string, slugB: string): ComparisonResult | null {
  const a = getResolvedWeapon(slugA);
  const b = getResolvedWeapon(slugB);

  if (!a || !b) return null;

  const atkA = a.baseAttack ?? 0;
  const atkB = b.baseAttack ?? 0;

  const attributes: CompareAttribute[] = [
    {
      label: "Game Asal",
      valueA: a.gameTitle,
      valueB: b.gameTitle,
      winner: "none",
    },
    {
      label: "Tipe Senjata",
      valueA: a.type,
      valueB: b.type,
      winner: "none",
    },
    {
      label: "Rarity / Kelangkaan",
      valueA: a.rarity ? String(a.rarity) : "Standar",
      valueB: b.rarity ? String(b.rarity) : "Standar",
      winner: "none",
    },
    {
      label: "Base Attack",
      valueA: a.baseAttack != null ? a.baseAttack : "—",
      valueB: b.baseAttack != null ? b.baseAttack : "—",
      winner: atkA > atkB ? "a" : atkB > atkA ? "b" : atkA && atkB ? "tie" : "none",
      note: atkA && atkB ? `Selisih: ${Math.abs(atkA - atkB)} ATK` : undefined,
    },
    {
      label: "Stat Sekunder / Scaling",
      valueA: a.secondaryStat || "—",
      valueB: b.secondaryStat || "—",
      winner: "none",
    },
    {
      label: "Skill Pasif Unik",
      valueA: a.passiveName || "—",
      valueB: b.passiveName || "—",
      winner: "none",
    },
    {
      label: "Deskripsi Efek Pasif",
      valueA: a.passiveDescription || "—",
      valueB: b.passiveDescription || "—",
      winner: "none",
    },
    {
      label: "Karakter Pengguna",
      valueA: a.characters.map((c) => c.name).join(", ") || "Semua karakter",
      valueB: b.characters.map((c) => c.name).join(", ") || "Semua karakter",
      winner: "none",
    },
  ];

  return {
    type: "weapon",
    entityA: {
      title: a.name,
      subtitle: `${a.gameTitle} · ${a.type}`,
      href: `/weapons/${a.slug}`,
      statsSummary: a.baseAttack != null ? `Base ATK: ${a.baseAttack}` : undefined,
    },
    entityB: {
      title: b.name,
      subtitle: `${b.gameTitle} · ${b.type}`,
      href: `/weapons/${b.slug}`,
      statsSummary: b.baseAttack != null ? `Base ATK: ${b.baseAttack}` : undefined,
    },
    attributes,
  };
}

/**
 * Universal dynamic comparator router
 */
export function getComparison(
  type: ComparisonType,
  slugA: string,
  slugB: string,
): ComparisonResult | null {
  switch (type) {
    case "game":
      return compareGames(slugA, slugB);
    case "character":
      return compareCharacters(slugA, slugB);
    case "weapon":
      return compareWeapons(slugA, slugB);
    default:
      return null;
  }
}
