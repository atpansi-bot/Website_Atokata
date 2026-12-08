/**
 * WALKTRUISM GUIDES DATA LAYER
 * Provides typed access to guides, relationship resolution for games, characters, bosses.
 */
import catalog from "../../data/walkthruism/generated/catalog.json" with { type: "json" };
import { gameModuleRegistry } from "./modules/game-module.ts";

export interface GuideSummary {
  slug: string;
  title: string;
  summary: string;
  difficulty?: string;
  content_kind?: string;
  gameSlug: string;
  gameTitle?: string;
}

const allGuides: GuideSummary[] = (catalog.guides || []).map((g: any) => {
  let matchedGameSlug = g.gameSlug || "";
  if (!matchedGameSlug) {
    if (g.slug.startsWith("elden-ring")) matchedGameSlug = "elden-ring";
    else if (g.slug.startsWith("hollow-knight")) matchedGameSlug = "hollow-knight";
    else if (g.slug.startsWith("celeste")) matchedGameSlug = "celeste";
    else if (g.slug.startsWith("botw")) matchedGameSlug = "the-legend-of-zelda-breath-of-the-wild";
    else if (g.slug.startsWith("persona-5")) matchedGameSlug = "persona-5-royal";
    else if (g.slug.startsWith("hades")) matchedGameSlug = "hades";
    else if (g.slug.startsWith("re4")) matchedGameSlug = "resident-evil-4";
    else if (g.slug.startsWith("slay-the-spire")) matchedGameSlug = "slay-the-spire";
  }
  return {
    slug: g.slug,
    title: g.title,
    summary: g.summary || "",
    difficulty: g.difficulty || "normal",
    content_kind: g.content_kind || "guide",
    gameSlug: matchedGameSlug,
    gameTitle: g.gameTitle || "",
  };
});

export function listAllGuides(): GuideSummary[] {
  return allGuides;
}

export function getGuide(slug: string): GuideSummary | undefined {
  return allGuides.find((g) => g.slug === slug);
}

export function listGuidesForGame(gameSlug: string): GuideSummary[] {
  const norm = gameSlug.toLowerCase().trim();
  const direct = allGuides.filter((g) => g.gameSlug.toLowerCase() === norm);
  if (direct.length > 0) return direct;

  // Check prefix match
  const byPrefix = allGuides.filter((g) => g.slug.toLowerCase().startsWith(norm));
  if (byPrefix.length > 0) return byPrefix;

  // Check module guides
  const mod = gameModuleRegistry.get(norm);
  if (mod?.entities?.characters) {
    const modGuideSlugs = new Set<string>();
    for (const char of mod.entities.characters) {
      if (char.guides) {
        for (const g of char.guides) {
          modGuideSlugs.add(g.slug);
        }
      }
    }
    const matched = allGuides.filter((g) => modGuideSlugs.has(g.slug));
    if (matched.length > 0) return matched;
  }

  return [];
}
