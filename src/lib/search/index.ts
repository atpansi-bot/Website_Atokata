import { games } from "../../data/games.ts";
import walkthruismCatalog from "../../data/walkthruism/generated/catalog.json" with { type: "json" };
import { helpArticles } from "../../data/help.ts";
import { hobbies } from "../../data/hobbies.ts";
import { projects } from "../../data/projects.ts";
import { labItems } from "../../data/lab.ts";
import { socialPlatforms } from "../../data/social.ts";
import { rankingCategories } from "../../data/games.ts";
import { ecosystemAbsolute } from "../../data/site.ts";

export const searchCategories = [
  "page",
  "project",
  "social",
  "hobby",
  "game",
  "help",
  "faq",
] as const;

export type SearchCategory = (typeof searchCategories)[number];

export type SearchItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  category: SearchCategory;
  keywords: string[];
};

export const searchIndex: SearchItem[] = [
  {
    id: "home",
    title: "Home",
    description: "Overview of Atokata projects, field notes, and visual archive.",
    href: "/",
    category: "page",
    keywords: ["home", "beranda", "atokata"],
  },
  {
    id: "profile",
    title: "Profile",
    description: "Background, working style, and public channels.",
    href: "/profile",
    category: "page",
    keywords: ["profil", "profile", "tentang", "about", "atokata", "overview"],
  },
  {
    id: "projects",
    title: "Projects",
    description: "Active web tools, bots, and architecture breakdowns.",
    href: "/projects",
    category: "page",
    keywords: ["proyek", "project", "direktori", "breakdown"],
  },
  {
    id: "lab",
    title: "Lab",
    description: "Separate space for small code experiments, rough sketches, and scratchpad notes.",
    href: "/lab",
    category: "page",
    keywords: ["lab", "eksperimen", "experiments", "sketsa", "sketch", "scratch", "tools"],
  },
  {
    id: "social",
    title: "Social Directory",
    description: "Public profiles across GitHub, Discord, Reddit, and other platforms.",
    href: "/social",
    category: "page",
    keywords: ["sosial", "social", "tautan", "links"],
  },
  {
    id: "hobbies",
    title: "Hobbies & Routine",
    description: "Swimming, solo motorcycle rides, reading, films, drawing, and games.",
    href: "/hobbies",
    category: "hobby",
    keywords: ["minat", "hobi", "hobby", "hobbies", "touring", "drawing"],
  },
  {
    id: "games",
    title: "Games",
    description: "Weighted Borda game rankings and notes.",
    href: "/games",
    category: "game",
    keywords: ["game", "games", "permainan", "ranking"],
  },
  {
    id: "games-rankings",
    title: "Game Rankings",
    description: "Category placements and side-by-side comparisons.",
    href: "/games/rankings",
    category: "game",
    keywords: ["ranking", "peringkat", "compare"],
  },
  {
    id: "games-preferences",
    title: "Game Preferences",
    description: "Category weights and evaluation priority order.",
    href: "/games/preferences",
    category: "game",
    keywords: ["preferensi", "preferences", "priority", "bobot", "weights"],
  },
  {
    id: "games-categories",
    title: "Evaluation Categories",
    description: "Six evaluation axes used in game rankings.",
    href: "/games/categories",
    category: "game",
    keywords: ["kategori", "categories", "gameplay", "story"],
  },
  {
    id: "activity",
    title: "Activity",
    description: "Public GitHub activity log and project updates.",
    href: "/activity",
    category: "page",
    keywords: ["aktivitas", "activity", "timeline", "github"],
  },
  {
    id: "search",
    title: "Search",
    description: "Search across pages, projects, games, and help guides.",
    href: "/search",
    category: "page",
    keywords: ["cari", "search"],
  },
  {
    id: "privacy",
    title: "Privacy",
    description: "Minimal data recorded locally and what is never stored.",
    href: "/privacy",
    category: "page",
    keywords: ["privasi", "privacy", "data"],
  },
  {
    id: "terms",
    title: "Terms",
    description: "Basic terms of using the site.",
    href: "/terms",
    category: "page",
    keywords: ["ketentuan", "terms"],
  },
  {
    id: "help",
    title: "Help Center",
    description: "Direct answers, troubleshooting, system status, and contact.",
    href: ecosystemAbsolute("help"),
    category: "help",
    keywords: ["bantuan", "help", "faq", "dukungan", "support"],
  },
  {
    id: "help-faq",
    title: "FAQ",
    description: "Common questions answered concisely.",
    href: ecosystemAbsolute("help", "/faq"),
    category: "faq",
    keywords: ["faq", "pertanyaan", "questions"],
  },
  {
    id: "help-contact",
    title: "Contact",
    description: "Send a note directly via the contact form.",
    href: ecosystemAbsolute("help", "/contact"),
    category: "help",
    keywords: ["kontak", "contact", "dukungan", "support"],
  },
  {
    id: "help-status",
    title: "System Status",
    description: "Health of the site and external data sources.",
    href: ecosystemAbsolute("help", "/status"),
    category: "help",
    keywords: ["status", "kesehatan", "health"],
  },
  {
    id: "help-search",
    title: "Search Help",
    description: "Search help guides and FAQ entries.",
    href: ecosystemAbsolute("help", "/search"),
    category: "help",
    keywords: ["bantuan", "cari", "help", "search"],
  },
  {
    id: "help-projects",
    title: "Project Help",
    description: "Documentation for Walkthruism and Botforge.",
    href: ecosystemAbsolute("help", "/projects"),
    category: "help",
    keywords: ["proyek", "projects", "walkthruism", "botforge"],
  },
  {
    id: "help-troubleshooting",
    title: "Troubleshooting",
    description: "Steps for common issues across the site.",
    href: ecosystemAbsolute("help", "/troubleshooting"),
    category: "help",
    keywords: ["troubleshooting", "masalah", "error"],
  },
  ...projects.map((project) => ({
    id: `project-${project.slug}`,
    title: project.name,
    description: project.descriptionEn,
    href: ecosystemAbsolute(project.slug),
    category: "project" as const,
    keywords: [project.name, project.slug, project.category, project.status, project.description],
  })),
  ...labItems.map((item) => ({
    id: `lab-${item.id}`,
    title: item.titleEn,
    description: item.summaryEn,
    href: item.href ?? `/lab#${item.id}`,
    category: "project" as const,
    keywords: [item.code, item.titleEn, item.title, item.kind, ...item.tags],
  })),
  ...socialPlatforms.map((platform) => ({
    id: `social-${platform.id}`,
    title: platform.name,
    description: `${platform.identity} — ${platform.summary}`,
    href: `/social/${platform.id}`,
    category: "social" as const,
    keywords: [platform.name, platform.username, platform.id, platform.identity],
  })),
  ...hobbies.map((hobby) => ({
    id: `hobby-${hobby.slug}`,
    title: hobby.titleEn,
    description: hobby.summaryEn,
    href: `/hobbies#${hobby.slug}`,
    category: "hobby" as const,
    keywords: [hobby.title, hobby.titleEn, hobby.group, hobby.groupEn, ...(hobby.pointsEn ?? [])],
  })),
  ...games.map((game) => ({
    id: `game-${game.slug}`,
    title: game.title,
    description: `${game.studio}, ${game.year}. ${game.noteEn}`,
    href: `/games/${game.slug}`,
    category: "game" as const,
    keywords: [game.title, game.studio, game.slug, ...game.platforms],
  })),
  ...((walkthruismCatalog as { games: { slug: string; title: string; summary: string; developer: string; genres: string[] }[] }).games.map((game) => ({
    id: `wt-game-${game.slug}`,
    title: game.title,
    description: `${game.developer}. ${game.summary}`,
    href: ecosystemAbsolute("walkthruism", `/games/${game.slug}`),
    category: "game" as const,
    keywords: [game.title, game.developer, game.slug, ...game.genres, "walkthruism"],
  }))),
  ...rankingCategories.map((category) => ({
    id: `category-${category.id}`,
    title: category.name,
    description: category.description,
    href: `/games/rankings?category=${category.id}`,
    category: "game" as const,
    keywords: [category.name, category.short, category.id],
  })),
  ...helpArticles.map((article) => ({
    id: `help-${article.slug}`,
    title: article.titleEn,
    description: article.summaryEn,
    href: `/help/${article.slug}`,
    category: "faq" as const,
    keywords: [article.titleEn, article.title, article.category, article.slug],
  })),
];

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = i - 1;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j] ?? 0;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min((row[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, prev + cost);
      prev = current;
    }
  }
  return row[b.length] ?? b.length;
}

function tokenScore(query: string, candidate: string): number {
  if (!query) return 0;
  if (candidate.includes(query)) return query.length / Math.max(candidate.length, 1) + 1;
  const tokens = candidate.split(" ");
  let best = 0;
  for (const token of tokens) {
    if (!token) continue;
    if (token.startsWith(query)) best = Math.max(best, 0.85);
    else if (query.startsWith(token) && token.length > 2) best = Math.max(best, 0.6);
    else {
      const distance = levenshtein(query, token);
      const maxLen = Math.max(query.length, token.length);
      if (maxLen && distance / maxLen <= 0.34) best = Math.max(best, 0.55 - distance * 0.05);
    }
  }
  return best;
}

export type SearchHit = SearchItem & { score: number };

export function searchItems(
  query: string,
  options: { category?: SearchCategory | "all"; limit?: number } = {},
): SearchHit[] {
  const q = normalize(query);
  const limit = options.limit ?? 20;
  const category = options.category ?? "all";
  const pool =
    category === "all" ? searchIndex : searchIndex.filter((item) => item.category === category);

  if (!q) {
    return pool.slice(0, limit).map((item) => ({ ...item, score: 0 }));
  }

  const terms = q.split(" ").filter(Boolean);
  const hits: SearchHit[] = [];

  for (const item of pool) {
    const hay = normalize(
      `${item.title} ${item.description} ${item.keywords.join(" ")} ${item.href}`,
    );
    let score = 0;
    for (const term of terms) {
      const part = tokenScore(term, hay);
      if (part === 0) {
        score = 0;
        break;
      }
      score += part;
    }
    if (score > 0) {
      if (normalize(item.title) === q) score += 2;
      else if (normalize(item.title).startsWith(q)) score += 1;
      hits.push({ ...item, score });
    }
  }

  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return hits.slice(0, limit);
}

export function suggest(query: string, limit = 6): SearchHit[] {
  return searchItems(query, { limit });
}

const RECENT_KEY = "atokata.recent-search";

export function readRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string").slice(0, 8);
  } catch {
    return [];
  }
}

export function writeRecentSearch(query: string): string[] {
  const trimmed = query.trim();
  if (!trimmed) return readRecentSearches();
  const next = [trimmed, ...readRecentSearches().filter((item) => item !== trimmed)].slice(0, 8);
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
  return next;
}

export function clearRecentSearches(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RECENT_KEY);
  } catch {
    /* ignore */
  }
}
