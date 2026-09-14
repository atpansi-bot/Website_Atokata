import {
  games,
  rankings,
  rankingCategories,
  type GameSlug,
  type RankingCategoryId,
} from "../../data/games.ts";

export type CategoryRank = {
  category: RankingCategoryId;
  rank: number;
  points: number;
};

export type GameScore = {
  slug: GameSlug;
  title: string;
  total: number;
  ranks: Record<RankingCategoryId, number>;
  weighted: Record<RankingCategoryId, number>;
};

const listSize = games.length;

export function pointsForRank(rank: number): number {
  if (rank < 1 || rank > listSize) return 0;
  return listSize - rank + 1;
}

export function rankInCategory(slug: GameSlug, category: RankingCategoryId): number {
  const index = rankings[category].indexOf(slug);
  return index === -1 ? listSize : index + 1;
}

export function scoreGame(slug: GameSlug): GameScore {
  const game = games.find((item) => item.slug === slug);
  if (!game) {
    throw new Error(`Unknown game: ${slug}`);
  }
  const ranks = {} as Record<RankingCategoryId, number>;
  const weighted = {} as Record<RankingCategoryId, number>;
  let total = 0;
  for (const category of rankingCategories) {
    const rank = rankInCategory(slug, category.id);
    const points = pointsForRank(rank) * category.weight;
    ranks[category.id] = rank;
    weighted[category.id] = points;
    total += points;
  }
  return { slug, title: game.title, total, ranks, weighted };
}

export function overallRanking(): GameScore[] {
  return games
    .map((game) => scoreGame(game.slug))
    .sort((a, b) => b.total - a.total || a.title.localeCompare(b.title));
}

export function rankingTable(category: RankingCategoryId | "overall"): GameScore[] {
  if (category === "overall") return overallRanking();
  return [...overallRanking()].sort((a, b) => a.ranks[category] - b.ranks[category]);
}

export function compareGames(a: GameSlug, b: GameSlug) {
  const left = scoreGame(a);
  const right = scoreGame(b);
  return {
    left,
    right,
    rows: rankingCategories.map((category) => ({
      category: category.id,
      name: category.name,
      short: category.short,
      left: left.ranks[category.id],
      right: right.ranks[category.id],
      lead: left.ranks[category.id] === right.ranks[category.id]
        ? "tie"
        : left.ranks[category.id] < right.ranks[category.id]
          ? "left"
          : "right",
    })),
  };
}

export function filterGames(query: string): typeof games[number][] {
  const q = query.trim().toLowerCase();
  if (!q) return [...games];
  return games.filter((game) => {
    const hay = `${game.title} ${game.studio} ${game.slug} ${game.platforms.join(" ")}`.toLowerCase();
    return hay.includes(q);
  });
}

export function maxWeightedScore(): number {
  return rankingCategories.reduce((sum, category) => sum + pointsForRank(1) * category.weight, 0);
}
