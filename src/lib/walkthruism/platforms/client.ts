import raw from "@/data/walkthruism/db/platforms.json";
import catalog from "@/data/walkthruism/generated/catalog.json";
import { platformSchema, type Platform, type PlatformWithGames } from "./schema";

function parseAll(): Platform[] {
  if (!Array.isArray(raw)) return [];
  const out: Platform[] = [];
  for (const row of raw) {
    const p = platformSchema.safeParse({
      ...row,
      aliases: Array.isArray((row as { aliases?: unknown }).aliases)
        ? (row as { aliases: string[] }).aliases
        : [],
    });
    if (p.success) out.push(p.data);
  }
  return out;
}

const platforms = parseAll();
const byId = new Map(platforms.map((p) => [p.id, p]));
const bySlug = new Map(platforms.map((p) => [p.slug, p]));
const byName = new Map(platforms.map((p) => [p.name.toLowerCase(), p]));

export function listPlatforms(): Platform[] {
  return platforms;
}

export function getPlatform(idOrSlug: string): Platform | undefined {
  const key = idOrSlug.trim();
  return byId.get(key) || bySlug.get(key) || byName.get(key.toLowerCase());
}

export function resolvePlatformId(query: string): string | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  if (byId.has(q)) return q;
  if (bySlug.has(q)) return bySlug.get(q)!.id;
  const named = byName.get(q);
  if (named) return named.id;
  for (const p of platforms) {
    if (p.aliases.some((a) => a.toLowerCase() === q)) return p.id;
    if (p.name.toLowerCase().includes(q) || p.id.includes(q)) return p.id;
  }
  return undefined;
}

type CatGame = {
  slug?: string;
  platforms?: string[];
  platformIds?: string[];
};

function catalogGames(): CatGame[] {
  const g = (catalog as { games?: CatGame[] }).games;
  return Array.isArray(g) ? g : [];
}

export function gameSlugsForPlatform(platformId: string): string[] {
  const platform = getPlatform(platformId);
  if (!platform) return [];
  const keys = new Set(
    [platform.id, platform.slug, platform.name, ...platform.aliases].map((s) => s.toLowerCase()),
  );
  const slugs: string[] = [];
  for (const g of catalogGames()) {
    const listed = [...(g.platforms || []), ...(g.platformIds || [])].map((s) =>
      String(s).toLowerCase(),
    );
    if (listed.some((x) => keys.has(x))) {
      if (g.slug) slugs.push(g.slug);
    }
  }
  return slugs;
}

export function listPlatformsWithGames(): PlatformWithGames[] {
  return platforms.map((p) => {
    const gameSlugs = gameSlugsForPlatform(p.id);
    return { ...p, gameSlugs, gameCount: gameSlugs.length };
  });
}

export function getPlatformWithGames(idOrSlug: string): PlatformWithGames | undefined {
  const p = getPlatform(idOrSlug);
  if (!p) return undefined;
  const gameSlugs = gameSlugsForPlatform(p.id);
  return { ...p, gameSlugs, gameCount: gameSlugs.length };
}

/** Group platforms by family for index UI */
export function platformsByFamily(): { family: string; platforms: PlatformWithGames[] }[] {
  const map = new Map<string, PlatformWithGames[]>();
  for (const p of listPlatformsWithGames()) {
    const f = p.family || "other";
    if (!map.has(f)) map.set(f, []);
    map.get(f)!.push(p);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([family, platforms]) => ({ family, platforms }));
}
