import type { ReleaseEntry, ReleaseTrackerDatabase } from "./schema";
import database from "@/data/walkthruism/releases-tracker/database.json";

const db = database as unknown as ReleaseTrackerDatabase;

function sortReleases(a: ReleaseEntry, b: ReleaseEntry) {
  return String(b.start || b.end || "").localeCompare(String(a.start || a.end || ""));
}

export function listAllReleases(): ReleaseEntry[] {
  return [...(db.releases || [])].sort(sortReleases);
}

export function listReleasesForGame(gameSlugOrId: string): ReleaseEntry[] {
  return listAllReleases().filter(
    (r) => r.gameSlug === gameSlugOrId || r.gameId === gameSlugOrId,
  );
}

export function getRelease(gameSlug: string, releaseSlug: string): ReleaseEntry | undefined {
  return (db.releases || []).find((r) => r.gameSlug === gameSlug && r.slug === releaseSlug);
}

export function deriveStatus(r: ReleaseEntry, now = new Date()): ReleaseEntry["status"] {
  if (r.status) return r.status;
  const t = now.getTime();
  const start = r.start ? Date.parse(r.start) : NaN;
  const end = r.end ? Date.parse(r.end) : NaN;
  if (!Number.isNaN(end) && t > end) return "ended";
  if (!Number.isNaN(start) && t < start) return "scheduled";
  if (!Number.isNaN(start) && (Number.isNaN(end) || t <= end)) return "live";
  return undefined;
}
