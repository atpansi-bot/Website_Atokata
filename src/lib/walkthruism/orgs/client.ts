import developersRaw from "@/data/walkthruism/db/developers.json";
import publishersRaw from "@/data/walkthruism/db/publishers.json";
import studiosRaw from "@/data/walkthruism/db/studios.json";
import catalog from "@/data/walkthruism/generated/catalog.json";
import { orgSchema, type Org, type OrgRole, type OrgWithGames } from "./schema";

function parseList(raw: unknown, role: OrgRole): Org[] {
  if (!Array.isArray(raw)) return [];
  const out: Org[] = [];
  for (const row of raw) {
    const base = row && typeof row === "object" ? { role, ...(row as object) } : null;
    if (!base) continue;
    const p = orgSchema.safeParse({
      ...base,
      aliases: Array.isArray((base as { aliases?: unknown }).aliases)
        ? (base as { aliases: string[] }).aliases
        : [],
    });
    if (p.success) out.push(p.data);
  }
  return out;
}

const developers = parseList(developersRaw, "developer");
const publishers = parseList(publishersRaw, "publisher");
const studios = parseList(studiosRaw, "studio");

function index(list: Org[]) {
  const byId = new Map(list.map((o) => [o.id, o]));
  const bySlug = new Map(list.map((o) => [o.slug, o]));
  const byName = new Map(list.map((o) => [o.name.toLowerCase(), o]));
  return { list, byId, bySlug, byName };
}

const devIdx = index(developers);
const pubIdx = index(publishers);
const stuIdx = index(studios);

function idx(role: OrgRole) {
  if (role === "developer") return devIdx;
  if (role === "publisher") return pubIdx;
  return stuIdx;
}

export function listOrgs(role: OrgRole): Org[] {
  return idx(role).list;
}

export function getOrg(role: OrgRole, idOrSlug: string): Org | undefined {
  const key = idOrSlug.trim();
  const i = idx(role);
  return i.byId.get(key) || i.bySlug.get(key) || i.byName.get(key.toLowerCase());
}

type CatGame = {
  slug?: string;
  developer?: string;
  publisher?: string;
  developers?: string[];
  publishers?: string[];
  studios?: string[];
  developerIds?: string[];
  publisherIds?: string[];
  studioIds?: string[];
};

function catalogGames(): CatGame[] {
  const g = (catalog as { games?: CatGame[] }).games;
  return Array.isArray(g) ? g : [];
}

function labelsForGame(g: CatGame, role: OrgRole): string[] {
  if (role === "developer") {
    return [
      ...(g.developers || []),
      ...(g.developerIds || []),
      ...(g.developer ? [g.developer] : []),
    ].map(String);
  }
  if (role === "publisher") {
    return [
      ...(g.publishers || []),
      ...(g.publisherIds || []),
      ...(g.publisher ? [g.publisher] : []),
    ].map(String);
  }
  return [...(g.studios || []), ...(g.studioIds || [])].map(String);
}

export function gameSlugsForOrg(role: OrgRole, orgId: string): string[] {
  const org = getOrg(role, orgId);
  if (!org) return [];
  const keys = new Set(
    [org.id, org.slug, org.name, ...org.aliases].map((s) => s.toLowerCase()),
  );
  const slugs: string[] = [];
  for (const g of catalogGames()) {
    const labels = labelsForGame(g, role).map((s) => s.toLowerCase());
    if (labels.some((x) => keys.has(x))) {
      if (g.slug) slugs.push(g.slug);
    }
  }
  return slugs;
}

export function listOrgsWithGames(role: OrgRole): OrgWithGames[] {
  return listOrgs(role).map((o) => {
    const gameSlugs = gameSlugsForOrg(role, o.id);
    return { ...o, gameSlugs, gameCount: gameSlugs.length };
  });
}

export function getOrgWithGames(role: OrgRole, idOrSlug: string): OrgWithGames | undefined {
  const o = getOrg(role, idOrSlug);
  if (!o) return undefined;
  const gameSlugs = gameSlugsForOrg(role, o.id);
  return { ...o, gameSlugs, gameCount: gameSlugs.length };
}

/** Filter query param key for this role */
export function filterParamForRole(role: OrgRole): "developer" | "publisher" | "studio" {
  return role;
}
