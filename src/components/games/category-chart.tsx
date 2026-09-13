import { rankingCategories, type RankingCategoryId } from "@/data/games";
import { scoreGame, type GameScore } from "@/lib/games/ranking";
import type { GameSlug } from "@/data/games";

export function CategoryBars({ slug }: { slug: GameSlug }) {
  const score = scoreGame(slug);
  return <ScoreBars score={score} />;
}

export function ScoreBars({ score }: { score: GameScore }) {
  return (
    <ul className="grid gap-3">
      {rankingCategories.map((category) => {
        const rank = score.ranks[category.id as RankingCategoryId];
        const width = ((10 - rank) / 9) * 100;
        return (
          <li key={category.id} className="grid gap-1">
            <div className="flex justify-between text-sm">
              <span>{category.short}</span>
              <span className="font-mono text-muted-foreground tabular-nums">#{rank}</span>
            </div>
            <div className="h-2 rounded-full bg-secondary">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${width}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
