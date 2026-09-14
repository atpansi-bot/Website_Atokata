import raw from "@/data/walkthruism/db/engines.json";
import catalog from "@/data/walkthruism/generated/catalog.json";
import { gameEngineSchema, type GameEngine, type GameEngineWithGames } from "./schema";

function parseAll(): GameEngine[] {
  if (!Array.isArray(raw)) return [];
  const out: GameEngine[] = [];
  for (const row of raw) {
    const p = gameEngineSchema.safeParse(row);
    if (p.success) out.push(p.data);
  }
  return out;
}

const engines = parseAll();
const byId = new Map(engines.map((e) => [e.id, e]));
const bySlug = new Map(engines.map((e) => [e.slug, e]));
const byName = new Map(engines.map((e) => [e.name.toLowerCase(), e]));

export function listEngines(): GameEngine[] {
  return engines;
}

export function getEngine(idOrSlug: string): GameEngine | undefined {
  const key = idOrSlug.trim();
  return byId.get(key) || bySlug.get(key) || byName.get(key.toLowerCase());
}

/** Match filter string (id, slug, name, or alias) to engine id. */
export function resolveEngineId(query: string): string | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  if (byId.has(q)) return q;
  if (bySlug.has(q)) return bySlug.get(q)!.id;
  const named = byName.get(q);
  if (named) return named.id;
  for (const e of engines) {
    const aliases = (e.metadata?.aliases as string[] | undefined) || [];
    if (aliases.some((a) => a.toLowerCase() === q)) return e.id;
    if (e.name.toLowerCase().includes(q) || e.id.includes(q)) return e.id;
  }
  return undefined;
}

type CatGame = {
  slug?: string;
  engines?: string[];
  engineIds?: string[];
  engine?: string;
};

function catalogGames(): CatGame[] {
  const g = (catalog as { games?: CatGame[] }).games;
  return Array.isArray(g) ? g : [];
}

/** Collect game slugs that list this engine (by id, slug, or name). */
export function gameSlugsForEngine(engineId: string): string[] {
  const engine = getEngine(engineId);
  if (!engine) return [];
  const keys = new Set(
    [engine.id, engine.slug, engine.name, ...((engine.metadata?.aliases as string[]) || [])].map(
      (s) => s.toLowerCase(),
    ),
  );
  const slugs: string[] = [];
  for (const g of catalogGames()) {
    const listed = [
      ...(g.engines || []),
      ...(g.engineIds || []),
      ...(g.engine ? [g.engine] : []),
    ].map((s) => String(s).toLowerCase());
    if (listed.some((x) => keys.has(x))) {
      if (g.slug) slugs.push(g.slug);
    }
  }
  return slugs;
}

export function listEnginesWithGames(): GameEngineWithGames[] {
  return engines.map((e) => {
    const gameSlugs = gameSlugsForEngine(e.id);
    return { ...e, gameSlugs, gameCount: gameSlugs.length };
  });
}

export function getEngineWithGames(idOrSlug: string): GameEngineWithGames | undefined {
  const e = getEngine(idOrSlug);
  if (!e) return undefined;
  const gameSlugs = gameSlugsForEngine(e.id);
  return { ...e, gameSlugs, gameCount: gameSlugs.length };
}
