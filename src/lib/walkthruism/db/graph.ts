/**
 * Game relationship graph — all edges optional.
 * UI must only render nodes/edges that exist in the dataset.
 */
import { getDatabase, getGameById, getGameBySlug } from "./client";
import type {
  Developer,
  Engine,
  Franchise,
  Game,
  GameRelation,
  GameRelationKind,
  Publisher,
  Series,
} from "./schema";

export type GraphNodeKind =
  | "game"
  | "developer"
  | "publisher"
  | "engine"
  | "franchise"
  | "series";

export type GraphNode = {
  kind: GraphNodeKind;
  id: string;
  slug?: string;
  label: string;
  href?: string;
};

export type GraphEdge = {
  from: string;
  to: string;
  kind: string;
  label: string;
};

export type GameRelationshipGraph = {
  root: GraphNode;
  developers: GraphNode[];
  publishers: GraphNode[];
  engines: GraphNode[];
  franchise?: GraphNode;
  series?: GraphNode;
  /** Typed game-to-game links present in data only */
  byKind: Partial<Record<GameRelationKind, { game: Game; relation: GameRelation }[]>>;
  edges: GraphEdge[];
};

function gameHref(slug: string) {
  return `/walkthruism/games/${slug}`;
}

export function buildGameRelationshipGraph(slug: string): GameRelationshipGraph | null {
  const game = getGameBySlug(slug);
  if (!game) return null;

  const db = getDatabase();
  const developers = new Map(db.developers.map((d) => [d.id, d]));
  const publishers = new Map(db.publishers.map((p) => [p.id, p]));
  const engines = new Map((db.engines || []).map((e) => [e.id, e]));
  const franchises = new Map((db.franchises || []).map((f) => [f.id, f]));
  const seriesMap = new Map((db.series || []).map((s) => [s.id, s]));
  const relations = (db.relations || []) as GameRelation[];

  const root: GraphNode = {
    kind: "game",
    id: game.id,
    slug: game.slug,
    label: game.title,
    href: gameHref(game.slug),
  };

  const devNodes: GraphNode[] = game.developerIds
    .map((id) => developers.get(id))
    .filter(Boolean)
    .map((d) => ({
      kind: "developer" as const,
      id: (d as Developer).id,
      slug: (d as Developer).slug,
      label: (d as Developer).name,
      href: `/walkthruism/games?q=${encodeURIComponent((d as Developer).name)}`,
    }));

  const pubNodes: GraphNode[] = game.publisherIds
    .map((id) => publishers.get(id))
    .filter(Boolean)
    .map((p) => ({
      kind: "publisher" as const,
      id: (p as Publisher).id,
      slug: (p as Publisher).slug,
      label: (p as Publisher).name,
      href: `/walkthruism/games?q=${encodeURIComponent((p as Publisher).name)}`,
    }));

  const engNodes: GraphNode[] = (game.engineIds || [])
    .map((id) => engines.get(id))
    .filter(Boolean)
    .map((e) => ({
      kind: "engine" as const,
      id: (e as Engine).id,
      slug: (e as Engine).slug,
      label: (e as Engine).name,
      href: `/walkthruism/games?q=${encodeURIComponent((e as Engine).name)}`,
    }));

  let franchiseNode: GraphNode | undefined;
  const franchiseId = game.franchiseId;
  if (franchiseId && franchises.has(franchiseId)) {
    const f = franchises.get(franchiseId)!;
    franchiseNode = {
      kind: "franchise",
      id: f.id,
      slug: f.slug,
      label: f.name,
      href: `/walkthruism/games?q=${encodeURIComponent(f.name)}`,
    };
  }

  let seriesNode: GraphNode | undefined;
  const seriesId = game.seriesId;
  if (seriesId && seriesMap.has(seriesId)) {
    const s = seriesMap.get(seriesId)!;
    seriesNode = {
      kind: "series",
      id: s.id,
      slug: s.slug,
      label: s.name,
      href: `/walkthruism/games?q=${encodeURIComponent(s.name)}`,
    };
  }

  const byKind: GameRelationshipGraph["byKind"] = {};
  const edges: GraphEdge[] = [];

  for (const d of devNodes) {
    edges.push({ from: root.id, to: d.id, kind: "developer", label: "Developer" });
  }
  for (const p of pubNodes) {
    edges.push({ from: root.id, to: p.id, kind: "publisher", label: "Publisher" });
  }
  for (const e of engNodes) {
    edges.push({ from: root.id, to: e.id, kind: "engine", label: "Engine" });
  }
  if (franchiseNode) {
    edges.push({ from: root.id, to: franchiseNode.id, kind: "franchise", label: "Franchise" });
  }
  if (seriesNode) {
    edges.push({ from: root.id, to: seriesNode.id, kind: "series", label: "Series" });
  }

  for (const rel of relations) {
    if (rel.fromGameId !== game.id && rel.toGameId !== game.id) continue;
    const otherId = rel.fromGameId === game.id ? rel.toGameId : rel.fromGameId;
    const other = getGameById(otherId);
    if (!other) continue;
    const list = byKind[rel.kind] || [];
    list.push({ game: other, relation: rel });
    byKind[rel.kind] = list;
    edges.push({
      from: rel.fromGameId,
      to: rel.toGameId,
      kind: rel.kind,
      label: rel.label || rel.kind,
    });
  }

  // Series members (same seriesId) as soft related — only if seriesId present
  if (seriesId) {
    const seriesPeers = db.games.filter((g) => g.id !== game.id && g.seriesId === seriesId);
    for (const peer of seriesPeers) {
      const list = byKind.related || [];
      if (!list.some((x) => x.game.id === peer.id)) {
        list.push({
          game: peer,
          relation: {
            id: `${game.id}__series__${peer.id}`,
            fromGameId: game.id,
            toGameId: peer.id,
            kind: "related",
            label: "Same series",
          },
        });
        byKind.related = list;
      }
    }
  }

  return {
    root,
    developers: devNodes,
    publishers: pubNodes,
    engines: engNodes,
    franchise: franchiseNode,
    series: seriesNode,
    byKind,
    edges,
  };
}

export const RELATION_KIND_LABELS: Record<GameRelationKind, string> = {
  dlc: "DLC",
  expansion: "Expansion",
  sequel: "Sequel",
  prequel: "Prequel",
  related: "Related games",
  remaster: "Remaster",
  remake: "Remake",
  "spin-off": "Spin-off",
};
