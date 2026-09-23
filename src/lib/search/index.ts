import { games } from "../../data/games.ts";
import walkthruismCatalog from "../../data/walkthruism/generated/catalog.json" with { type: "json" };
import { helpArticles } from "../../data/help.ts";
import { hobbies } from "../../data/hobbies.ts";
import { projects } from "../../data/projects.ts";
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
    title: "Beranda",
    description: "Ikhtisar ekosistem Atokata.",
    href: "/",
    category: "page",
    keywords: ["home", "beranda", "atokata"],
  },
  {
    id: "profile",
    title: "Profil",
    description: "Identitas, fokus, dan kehadiran komunitas.",
    href: "/profile",
    category: "page",
    keywords: ["profil", "tentang", "atokata", "overview"],
  },
  {
    id: "projects",
    title: "Proyek",
    description: "Direktori proyek aktif.",
    href: "/projects",
    category: "page",
    keywords: ["proyek", "project", "direktori"],
  },
  {
    id: "social",
    title: "Social Hub",
    description: "Semua profil publik Atokata.",
    href: "/social",
    category: "page",
    keywords: ["sosial", "social", "tautan"],
  },
  {
    id: "hobbies",
    title: "Minat",
    description: "Olahraga, touring, membaca, tontonan, dan game.",
    href: "/hobbies",
    category: "hobby",
    keywords: ["minat", "hobi", "hobby"],
  },
  {
    id: "games",
    title: "Game",
    description: "Preferensi dan ranking game.",
    href: "/games",
    category: "game",
    keywords: ["game", "permainan"],
  },
  {
    id: "games-rankings",
    title: "Ranking game",
    description: "Peringkat per kategori dan perbandingan.",
    href: "/games/rankings",
    category: "game",
    keywords: ["ranking", "peringkat", "compare"],
  },
  {
    id: "games-preferences",
    title: "Preferensi game",
    description: "Urutan prioritas penilaian.",
    href: "/games/preferences",
    category: "game",
    keywords: ["preferensi", "priority", "bobot"],
  },
  {
    id: "games-categories",
    title: "Kategori penilaian",
    description: "Enam kategori yang dipakai untuk ranking.",
    href: "/games/categories",
    category: "game",
    keywords: ["kategori", "gameplay", "story"],
  },
  {
    id: "activity",
    title: "Aktivitas",
    description: "Aktivitas publik yang memang tersedia.",
    href: "/activity",
    category: "page",
    keywords: ["aktivitas", "timeline", "github"],
  },
  {
    id: "search",
    title: "Pencarian",
    description: "Cari halaman, proyek, game, dan bantuan.",
    href: "/search",
    category: "page",
    keywords: ["cari", "search"],
  },
  {
    id: "privacy",
    title: "Privasi",
    description: "Data yang dikumpulkan dan yang tidak.",
    href: "/privacy",
    category: "page",
    keywords: ["privasi", "privacy", "data"],
  },
  {
    id: "terms",
    title: "Ketentuan",
    description: "Ketentuan pemakaian situs.",
    href: "/terms",
    category: "page",
    keywords: ["ketentuan", "terms"],
  },
  {
    id: "help",
    title: "Pusat Bantuan",
    description: "FAQ, panduan, status, dan kontak.",
    href: ecosystemAbsolute("help"),
    category: "help",
    keywords: ["bantuan", "help", "faq", "dukungan"],
  },
  {
    id: "help-faq",
    title: "FAQ",
    description: "Pertanyaan yang sering muncul.",
    href: ecosystemAbsolute("help", "/faq"),
    category: "faq",
    keywords: ["faq", "pertanyaan"],
  },
  {
    id: "help-contact",
    title: "Kontak dukungan",
    description: "Formulir bantuan.",
    href: ecosystemAbsolute("help", "/contact"),
    category: "help",
    keywords: ["kontak", "contact", "dukungan", "support"],
  },
  {
    id: "help-status",
    title: "Status sistem",
    description: "Kesehatan situs dan sumber data eksternal.",
    href: ecosystemAbsolute("help", "/status"),
    category: "help",
    keywords: ["status", "kesehatan", "health"],
  },
  {
    id: "help-search",
    title: "Cari di bantuan",
    description: "Pencarian khusus pusat bantuan.",
    href: ecosystemAbsolute("help", "/search"),
    category: "help",
    keywords: ["bantuan", "cari"],
  },
  {
    id: "help-projects",
    title: "Bantuan proyek",
    description: "Walkthruism dan Botforge.",
    href: ecosystemAbsolute("help", "/projects"),
    category: "help",
    keywords: ["proyek", "walkthruism", "botforge"],
  },
  {
    id: "help-troubleshooting",
    title: "Pemecahan masalah",
    description: "Langkah untuk gangguan yang sering terjadi.",
    href: ecosystemAbsolute("help", "/troubleshooting"),
    category: "help",
    keywords: ["troubleshooting", "masalah", "error"],
  },
  ...projects.map((project) => ({
    id: `project-${project.slug}`,
    title: project.name,
    description: project.description,
    href: ecosystemAbsolute(project.slug),
    category: "project" as const,
    keywords: [project.name, project.slug, project.category, project.status],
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
    title: hobby.title,
    description: hobby.summary,
    href: `/hobbies#${hobby.slug}`,
    category: "hobby" as const,
    keywords: [hobby.title, hobby.group, ...(hobby.points ?? [])],
  })),
  ...games.map((game) => ({
    id: `game-${game.slug}`,
    title: game.title,
    description: `${game.studio}, ${game.year}. ${game.note}`,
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
    title: article.title,
    description: article.summary,
    href: `/help/${article.slug}`,
    category: "faq" as const,
    keywords: [article.title, article.category, article.slug],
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
