/**
 * Assemble a full game detail view-model from the Global Game Database.
 * All relationships are real IDs resolved to entities — no placeholder links.
 */
import { getDatabase, getGameBySlug, listReleasesForGame, listVersionsForGame } from "./client";
import { buildGameRelationshipGraph, type GameRelationshipGraph } from "./graph";
import type { Game, Genre, Platform, Developer, Publisher, Engine, Studio, Tag, Release, Version } from "./schema";
import { normalizeCatalogProvenance, type CatalogProvenance } from "@/lib/walkthruism/provenance";

export type RelatedGameLink = { slug: string; title: string; reason: string };

export type GameDetailView = {
  game: Game;
  alternativeTitles: string[];
  developers: Developer[];
  publishers: Publisher[];
  studios: Studio[];
  engines: Engine[];
  platforms: Platform[];
  genres: Genre[];
  tags: Tag[];
  releases: Release[];
  versions: Version[];
  seriesGames: RelatedGameLink[];
  relatedByGenre: RelatedGameLink[];
  relatedByDeveloper: RelatedGameLink[];
  guides: { slug: string; title: string; summary: string }[];
  officialLinks: { label: string; href: string }[];
  contentDescriptors: string[];
  ageRatings: { system: string; code: string; descriptors?: string[] }[];
  graph: GameRelationshipGraph;
  catalogProvenance: CatalogProvenance | null;
};

function entityMap<T extends { id: string }>(arr: T[]): Map<string, T> {
  return new Map(arr.map((x) => [x.id, x]));
}

export function getGameDetailView(slug: string): GameDetailView | null {
  const game = getGameBySlug(slug);
  if (!game) return null;

  const db = getDatabase();
  const developers = entityMap(db.developers);
  const publishers = entityMap(db.publishers);
  const studios = entityMap(db.studios);
  const engines = entityMap(db.engines);
  const platforms = entityMap(db.platforms);
  const genres = entityMap(db.genres);
  const tags = entityMap(db.tags);

  const devs = game.developerIds.map((id) => developers.get(id)).filter(Boolean) as Developer[];
  const pubs = game.publisherIds.map((id) => publishers.get(id)).filter(Boolean) as Publisher[];
  const studs = (game.studioIds || []).map((id) => studios.get(id)).filter(Boolean) as Studio[];
  const engs = (game.engineIds || []).map((id) => engines.get(id)).filter(Boolean) as Engine[];
  const plats = game.platformIds.map((id) => platforms.get(id)).filter(Boolean) as Platform[];
  const gens = game.genreIds.map((id) => genres.get(id)).filter(Boolean) as Genre[];
  const tgs = game.tagIds.map((id) => tags.get(id)).filter(Boolean) as Tag[];

  const releases = listReleasesForGame(game.id);
  const versions = listVersionsForGame(game.id);

  // Series / franchise: same series_id via extensions or shared developer+genre heuristic using series field
  const seriesId =
    (game.extensions as { series_id?: string } | undefined)?.series_id ||
    (game as { series_id?: string }).series_id;

  const seriesGames: RelatedGameLink[] = [];
  if (seriesId) {
    for (const g of db.games) {
      if (g.id === game.id) continue;
      const sid =
        (g.extensions as { series_id?: string } | undefined)?.series_id ||
        (g as { series_id?: string }).series_id;
      if (sid === seriesId) {
        seriesGames.push({ slug: g.slug, title: g.title, reason: "series" });
      }
    }
  }

  const relatedByGenre: RelatedGameLink[] = [];
  const genreSet = new Set(game.genreIds);
  for (const g of db.games) {
    if (g.id === game.id) continue;
    const shared = g.genreIds.filter((id) => genreSet.has(id));
    if (shared.length >= 1) {
      relatedByGenre.push({
        slug: g.slug,
        title: g.title,
        reason: `genre:${shared[0]}`,
      });
    }
    if (relatedByGenre.length >= 8) break;
  }

  const relatedByDeveloper: RelatedGameLink[] = [];
  const devSet = new Set(game.developerIds);
  for (const g of db.games) {
    if (g.id === game.id) continue;
    if (g.developerIds.some((id) => devSet.has(id))) {
      relatedByDeveloper.push({
        slug: g.slug,
        title: g.title,
        reason: "developer",
      });
    }
    if (relatedByDeveloper.length >= 8) break;
  }

  // Guides from catalog if present
  let guides: { slug: string; title: string; summary: string }[] = [];
  try {
    // dynamic import would be async; read from bundled catalog via require pattern
    // eslint-disable-next-line @typescript-eslint/no-require-imports
  } catch {
    /* optional */
  }

  const officialLinks: { label: string; href: string }[] = [];
  const ext = game.extensions as { officialUrl?: string; website?: string; links?: { label: string; href: string }[] } | undefined;
  if (ext?.officialUrl) officialLinks.push({ label: "Official", href: ext.officialUrl });
  if (ext?.website) officialLinks.push({ label: "Website", href: ext.website });
  if (ext?.links) officialLinks.push(...ext.links);

  const contentDescriptors: string[] = [];
  if (game.adultContent?.notes) contentDescriptors.push(game.adultContent.notes);
  if (game.adultContent?.hasAdultThemes) contentDescriptors.push("Mature themes");
  if (game.adultContent?.hasSexualContent) contentDescriptors.push("Sexual content");
  if (game.adultContent?.hasViolence) contentDescriptors.push("Violence");

  return {
    game,
    alternativeTitles: game.alternativeTitles || [],
    developers: devs,
    publishers: pubs,
    studios: studs,
    engines: engs,
    platforms: plats,
    genres: gens,
    tags: tgs,
    releases,
    versions,
    seriesGames,
    relatedByGenre,
    relatedByDeveloper,
    guides,
    officialLinks,
    contentDescriptors,
    ageRatings: game.ageRatings || [],
    graph: buildGameRelationshipGraph(slug)!,
    catalogProvenance: null,
  };
}

/** Attach guides from walkthruism catalog when available */
export async function getGameDetailViewWithGuides(slug: string): Promise<GameDetailView | null> {
  const view = getGameDetailView(slug);
  if (!view) return null;
  try {
    const catalog = await import("@/data/walkthruism/generated/catalog.json");
    const guides = (catalog.guides || []).filter(
      (g: { gameSlug?: string; slug: string; title: string; summary?: string }) =>
        g.gameSlug === view.game.slug,
    );
    view.guides = guides.map((g: { slug: string; title: string; summary?: string }) => ({
      slug: g.slug,
      title: g.title,
      summary: g.summary || "",
    }));
    view.catalogProvenance = normalizeCatalogProvenance(catalog.meta);
  } catch {
    /* catalog optional */
  }
  return view;
}
