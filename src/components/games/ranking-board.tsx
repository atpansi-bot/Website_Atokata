import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  games,
  localizeCategory,
  rankingCategories,
  type GameSlug,
  type RankingCategoryId,
} from "@/data/games";
import { compareGames, filterGames, rankingTable, scoreGame } from "@/lib/games/ranking";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type CategoryKey = RankingCategoryId | "overall";

export function RankingBoard({
  initialCategory = "overall",
  initialA,
  initialB,
  initialQuery = "",
}: {
  initialCategory?: CategoryKey;
  initialA?: string;
  initialB?: string;
  initialQuery?: string;
}) {
  const { lang, t } = useI18n();
  const isId = lang === "id";
  const [category, setCategory] = useState<CategoryKey>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<"rank" | "title">("rank");
  const [left, setLeft] = useState<GameSlug | "">((initialA as GameSlug) || "");
  const [right, setRight] = useState<GameSlug | "">((initialB as GameSlug) || "");

  const localizedCategories = useMemo(
    () => rankingCategories.map((c) => localizeCategory(c, lang)),
    [lang],
  );

  const rows = useMemo(() => {
    const filtered = new Set(filterGames(query).map((game) => game.slug));
    const table = rankingTable(category).filter((row) => filtered.has(row.slug));
    if (sort === "title") return [...table].sort((a, b) => a.title.localeCompare(b.title));
    return table;
  }, [category, query, sort]);

  const comparison = left && right && left !== right ? compareGames(left, right) : null;

  return (
    <div className="grid gap-10">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs text-muted-foreground">
          {isId ? "Kategori Penilaian" : "Category"}
        </p>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.games.rankingsEyebrow}>
          <FilterChip active={category === "overall"} onClick={() => setCategory("overall")}>
            {isId ? "Keseluruhan" : "Overall"}
          </FilterChip>
          {localizedCategories.map((item) => (
            <FilterChip
              key={item.id}
              active={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.displayShort}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={isId ? "Saring judul, studio, platform" : "Filter title, studio, platform"}
          aria-label={isId ? "Saring game" : "Filter games"}
          className="md:max-w-sm"
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant={sort === "rank" ? "default" : "outline"}
            size="sm"
            onClick={() => setSort("rank")}
          >
            {isId ? "Urut peringkat" : "Sort by rank"}
          </Button>
          <Button
            type="button"
            variant={sort === "title" ? "default" : "outline"}
            size="sm"
            onClick={() => setSort("title")}
          >
            {isId ? "Urut nama" : "Sort by title"}
          </Button>
        </div>
      </div>

      <ol className="grid gap-2">
        {rows.length === 0 ? (
          <li className="rounded-xl border border-border bg-card px-4 py-8 text-sm text-muted-foreground">
            {isId ? "Tidak ada judul yang cocok dengan saringan ini." : "No titles match that filter."}
          </li>
        ) : (
          rows.map((row, index) => {
            const rank = category === "overall" ? index + 1 : row.ranks[category];
            const score = category === "overall" ? row.total : undefined;
            return (
              <li key={row.slug}>
                <Link
                  to="/games/$slug"
                  params={{ slug: row.slug }}
                  className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/50"
                >
                  <span className="font-mono text-sm text-muted-foreground tabular-nums">
                    {rank}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{row.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {games.find((game) => game.slug === row.slug)?.studio}
                    </span>
                  </span>
                  {score != null ? (
                    <span className="font-mono text-sm text-muted-foreground tabular-nums">
                      {score}
                    </span>
                  ) : (
                    <Badge tone="muted">#{rank}</Badge>
                  )}
                </Link>
              </li>
            );
          })
        )}
      </ol>

      <section className="rounded-xl border border-border bg-card p-5 md:p-6">
        <h2 className="text-xl font-bold text-foreground">{isId ? "Bandingkan" : "Compare"}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {isId
            ? "Pilih dua judul. Angka pada tabel menunjukkan peringkat (1 = tertinggi) dari dataset."
            : "Select two titles. Numbers show category rank (1 = highest) directly from the stored dataset."}
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <GameSelect label="Game A" value={left} onChange={setLeft} exclude={right} isId={isId} />
          <GameSelect label="Game B" value={right} onChange={setRight} exclude={left} isId={isId} />
        </div>
        {comparison ? (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <caption className="sr-only">
                {comparison.left.title} vs {comparison.right.title}
              </caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 font-medium">{isId ? "Kategori" : "Category"}</th>
                  <th className="py-2 font-medium">{comparison.left.title}</th>
                  <th className="py-2 font-medium">{comparison.right.title}</th>
                </tr>
              </thead>
              <tbody>
                {comparison.rows.map((row) => {
                  const cat = localizedCategories.find((c) => c.id === row.category);
                  return (
                    <tr key={row.category} className="border-b border-border/70">
                      <td className="py-2">{cat?.displayShort ?? row.short}</td>
                      <td
                        className={cn(
                          "py-2 font-mono tabular-nums",
                          row.lead === "left" && "text-ok",
                        )}
                      >
                        {row.left}
                      </td>
                      <td
                        className={cn(
                          "py-2 font-mono tabular-nums",
                          row.lead === "right" && "text-ok",
                        )}
                      >
                        {row.right}
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td className="py-2">{isId ? "Skor berbobot" : "Weighted total"}</td>
                  <td className="py-2 font-mono tabular-nums">{comparison.left.total}</td>
                  <td className="py-2 font-mono tabular-nums">{comparison.right.total}</td>
                </tr>
              </tbody>
            </table>
            <RankBars
              left={comparison.left.slug}
              right={comparison.right.slug}
              leftTitle={comparison.left.title}
              rightTitle={comparison.right.title}
              categories={localizedCategories}
              isId={isId}
            />
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            {isId ? "Pilih dua judul yang berbeda." : "Choose two different titles."}
          </p>
        )}
      </section>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "min-h-11 rounded-lg border px-4 text-xs font-medium transition-colors duration-150",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function GameSelect({
  label,
  value,
  onChange,
  exclude,
  isId,
}: {
  label: string;
  value: GameSlug | "";
  onChange: (value: GameSlug | "") => void;
  exclude: GameSlug | "";
  isId: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm">
      {label}
      <select
        className="h-11 rounded-lg border border-border bg-card px-3 text-sm"
        value={value}
        onChange={(event) => onChange(event.target.value as GameSlug | "")}
      >
        <option value="">{isId ? "Pilih game" : "Select a game"}</option>
        {games.map((game) => (
          <option key={game.slug} value={game.slug} disabled={game.slug === exclude}>
            {game.title}
          </option>
        ))}
      </select>
    </label>
  );
}

function RankBars({
  left,
  right,
  leftTitle,
  rightTitle,
  categories,
  isId,
}: {
  left: GameSlug;
  right: GameSlug;
  leftTitle: string;
  rightTitle: string;
  categories: ReturnType<typeof localizeCategory>[];
  isId: boolean;
}) {
  const a = scoreGame(left);
  const b = scoreGame(right);
  return (
    <div className="mt-6 grid gap-3" aria-hidden="true">
      {categories.map((category) => {
        const leftPct = ((10 - a.ranks[category.id]) / 9) * 100;
        const rightPct = ((10 - b.ranks[category.id]) / 9) * 100;
        return (
          <div key={category.id} className="grid gap-1">
            <p className="text-xs text-muted-foreground">{category.displayShort}</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-2 rounded-full bg-secondary">
                <div
                  className="h-2 rounded-full bg-primary/80"
                  style={{ width: `${leftPct}%` }}
                  title={`${leftTitle}: ${isId ? "peringkat" : "rank"} ${a.ranks[category.id]}`}
                />
              </div>
              <div className="h-2 rounded-full bg-secondary">
                <div
                  className="h-2 rounded-full bg-ok/80"
                  style={{ width: `${rightPct}%` }}
                  title={`${rightTitle}: ${isId ? "peringkat" : "rank"} ${b.ranks[category.id]}`}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
