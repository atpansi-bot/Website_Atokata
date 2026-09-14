/**
 * Advanced query builder → same FilterCriteria as the standard filter engine.
 * Rules are pure data; compilation is deterministic.
 */

import type { BooleanMode, FilterCriteria } from "./types";
import { criteriaToSearch, searchToCriteria, type FilterSearchParams } from "./url";

export type QueryField =
  | "genre"
  | "platform"
  | "tag"
  | "developer"
  | "publisher"
  | "studio"
  | "engine"
  | "rating"
  | "year"
  | "status"
  | "title"
  | "business";

export type QueryOperator = "eq" | "gte" | "lte" | "not";

export type QueryRule = {
  id: string;
  field: QueryField;
  operator: QueryOperator;
  value: string;
};

export const QUERY_FIELDS: { id: QueryField; label: string; operators: QueryOperator[] }[] = [
  { id: "genre", label: "Genre", operators: ["eq", "not"] },
  { id: "platform", label: "Platform", operators: ["eq"] },
  { id: "tag", label: "Tag", operators: ["eq", "not"] },
  { id: "developer", label: "Developer", operators: ["eq"] },
  { id: "publisher", label: "Publisher", operators: ["eq"] },
  { id: "studio", label: "Studio", operators: ["eq"] },
  { id: "engine", label: "Engine", operators: ["eq"] },
  { id: "rating", label: "Rating", operators: ["gte", "lte"] },
  { id: "year", label: "Release year", operators: ["gte", "lte"] },
  { id: "status", label: "Status", operators: ["eq"] },
  { id: "title", label: "Title contains", operators: ["eq"] },
  { id: "business", label: "Business model", operators: ["eq"] },
];

export function newRule(partial?: Partial<QueryRule>): QueryRule {
  return {
    id: `r-${Math.random().toString(36).slice(2, 9)}`,
    field: partial?.field ?? "genre",
    operator: partial?.operator ?? "eq",
    value: partial?.value ?? "",
  };
}

function num(v: string): number | undefined {
  const n = Number(String(v).trim());
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Compile rule list into FilterCriteria.
 * Multiple genre eq → includeGenres + genreMode "and"
 * Multiple tag eq → includeTags + tagMode "and"
 * not genre/tag → exclude list
 * rating gte/lte → ratingMin/Max (values ≤10 treated as /10 scale → ×10 for Metacritic-like 0–100)
 */
export function rulesToCriteria(rules: QueryRule[], base?: FilterCriteria): FilterCriteria {
  const c: FilterCriteria = { ...(base || {}) };
  const genres: string[] = [];
  const tags: string[] = [];
  const exclude: string[] = [...(c.exclude || [])];
  const business: string[] = [...(c.businessModels || [])];

  for (const rule of rules) {
    const v = rule.value.trim();
    if (!v) continue;

    switch (rule.field) {
      case "genre":
        if (rule.operator === "not") exclude.push(v);
        else genres.push(v);
        break;
      case "tag":
        if (rule.operator === "not") exclude.push(v);
        else tags.push(v);
        break;
      case "platform":
        c.platform = v;
        break;
      case "developer":
        c.developer = v;
        break;
      case "publisher":
        c.publisher = v;
        break;
      case "studio":
        c.studio = v;
        break;
      case "engine":
        c.engine = v;
        break;
      case "title":
        c.title = v;
        break;
      case "status":
        c.status = [v as NonNullable<FilterCriteria["status"]>[number]];
        break;
      case "business":
        business.push(v);
        break;
      case "rating": {
        let n = num(v);
        if (n == null) break;
        // Normalize 0–10 scores to 0–100 for comparison with Metacritic-style data
        let scale = 100;
        if (n <= 10) {
          n = n * 10;
          scale = 100;
        }
        c.ratingScale = scale;
        if (rule.operator === "gte") c.ratingMin = n;
        if (rule.operator === "lte") c.ratingMax = n;
        break;
      }
      case "year": {
        const y = num(v);
        if (y == null) break;
        if (rule.operator === "gte") c.releaseYearMin = y;
        if (rule.operator === "lte") c.releaseYearMax = y;
        break;
      }
      default:
        break;
    }
  }

  if (genres.length) {
    c.includeGenres = genres;
    c.genreMode = "and" as BooleanMode;
  }
  if (tags.length) {
    c.includeTags = tags;
    c.tagMode = "and" as BooleanMode;
  }
  if (exclude.length) c.exclude = [...new Set(exclude)];
  if (business.length) c.businessModels = business;

  return c;
}

/** Approximate reverse of rulesToCriteria for UI hydration from URL criteria. */
export function criteriaToRules(c: FilterCriteria): QueryRule[] {
  const rules: QueryRule[] = [];
  for (const g of c.includeGenres || []) {
    rules.push(newRule({ field: "genre", operator: "eq", value: g }));
  }
  for (const t of c.includeTags || []) {
    rules.push(newRule({ field: "tag", operator: "eq", value: t }));
  }
  for (const x of c.exclude || []) {
    // Heuristic: treat as tag exclude unless looks like known genre-only — user can edit
    rules.push(newRule({ field: "tag", operator: "not", value: x }));
  }
  if (c.platform) rules.push(newRule({ field: "platform", operator: "eq", value: c.platform }));
  if (c.developer) rules.push(newRule({ field: "developer", operator: "eq", value: c.developer }));
  if (c.publisher) rules.push(newRule({ field: "publisher", operator: "eq", value: c.publisher }));
  if (c.studio) rules.push(newRule({ field: "studio", operator: "eq", value: c.studio }));
  if (c.engine) rules.push(newRule({ field: "engine", operator: "eq", value: c.engine }));
  if (c.title) rules.push(newRule({ field: "title", operator: "eq", value: c.title }));
  if (c.status?.[0]) rules.push(newRule({ field: "status", operator: "eq", value: c.status[0] }));
  if (c.ratingMin != null) {
    const display = c.ratingMin <= 10 ? String(c.ratingMin) : String(c.ratingMin / 10);
    rules.push(newRule({ field: "rating", operator: "gte", value: display }));
  }
  if (c.ratingMax != null) {
    const display = c.ratingMax <= 10 ? String(c.ratingMax) : String(c.ratingMax / 10);
    rules.push(newRule({ field: "rating", operator: "lte", value: display }));
  }
  if (c.releaseYearMin != null)
    rules.push(newRule({ field: "year", operator: "gte", value: String(c.releaseYearMin) }));
  if (c.releaseYearMax != null)
    rules.push(newRule({ field: "year", operator: "lte", value: String(c.releaseYearMax) }));
  for (const b of c.businessModels || []) {
    rules.push(newRule({ field: "business", operator: "eq", value: b }));
  }
  return rules;
}

export function rulesToSearchParams(rules: QueryRule[]): FilterSearchParams {
  return criteriaToSearch(rulesToCriteria(rules));
}

export function searchParamsToRules(s: FilterSearchParams): QueryRule[] {
  return criteriaToRules(searchToCriteria(s));
}

/** Human-readable summary for the example query shape */
export function formatRulesSummary(rules: QueryRule[]): string {
  const parts = rules
    .filter((r) => r.value.trim())
    .map((r) => {
      const op =
        r.operator === "eq" ? "=" : r.operator === "gte" ? ">=" : r.operator === "lte" ? "<=" : "NOT";
      if (r.operator === "not") return `NOT ${r.field} = ${r.value}`;
      return `${r.field} ${op} ${r.value}`;
    });
  return parts.join(" AND ");
}
