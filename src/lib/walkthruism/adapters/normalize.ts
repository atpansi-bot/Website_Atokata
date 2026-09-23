import type { GameRecord } from "./types.ts";

export function listField(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String).map((s) => s.trim()).filter(Boolean);
  return String(v ?? "")
    .split(/[|;]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function normalizeGameRow(row: Record<string, unknown>): GameRecord {
  const year = Number(row.release_year);
  const meta =
    row.metacritic === "" || row.metacritic == null ? null : Number(row.metacritic);
  return {
    id: String(row.id || row.slug || "").trim(),
    slug: String(row.slug || "").trim(),
    title: String(row.title || "").trim(),
    release_year: Number.isFinite(year) ? year : 0,
    developer: String(row.developer || "").trim(),
    publisher: String(row.publisher || "").trim(),
    summary: String(row.summary || "").trim(),
    metacritic: Number.isFinite(meta as number) ? (meta as number) : null,
    series_id: row.series_id ? String(row.series_id) : null,
    genres: listField(row.genres),
    platforms: listField(row.platforms),
    status: String(row.status || "released"),
    contentVisibility: String(row.contentVisibility || "safe"),
  };
}

export function validateGameRows(data: unknown[]): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  data.forEach((raw, i) => {
    const row = raw as Record<string, unknown>;
    const ctx = `row ${i + 1}`;
    const id = String(row.id || row.slug || "").trim();
    const slug = String(row.slug || "").trim();
    const title = String(row.title || "").trim();
    if (!id) issues.push(`${ctx}: missing id`);
    if (!slug) issues.push(`${ctx}: missing slug`);
    if (!title) issues.push(`${ctx}: missing title`);
    if (id && ids.has(id)) issues.push(`${ctx}: duplicate id ${id}`);
    if (slug && slugs.has(slug)) issues.push(`${ctx}: duplicate slug ${slug}`);
    if (id) ids.add(id);
    if (slug) slugs.add(slug);
    const year = Number(row.release_year);
    if (!Number.isFinite(year) || year < 1970 || year > 2100) {
      issues.push(`${ctx} (${slug || "?"}): invalid release_year`);
    }
  });
  return issues;
}
