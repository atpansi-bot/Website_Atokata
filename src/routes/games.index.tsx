import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { rankingCategories, games } from "@/data/games";
import { overallRanking } from "@/lib/games/ranking";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { ecosystemAbsolute } from "@/data/site";

export const Route = createFileRoute("/games/")({
  validateSearch: (s: Record<string, unknown>): {
    q?: string;
    genre?: string;
    platform?: string;
    sort?: string;
  } => ({
    q: typeof s.q === "string" ? s.q : undefined,
    genre: typeof s.genre === "string" ? s.genre : undefined,
    platform: typeof s.platform === "string" ? s.platform : undefined,
    sort: typeof s.sort === "string" ? s.sort : undefined,
  }),
  head: () =>
    pageHead({
      title: "Games",
      description: "Atokata game preferences: six weighted evaluation categories stored as a static dataset.",
      path: "/games",
    }),
  component: GamesIndex,
});

function GamesIndex() {
  const overall = overallRanking();
  const search = Route.useSearch();
  const { lang, t } = useI18n();
  const wantsCatalog = Boolean(search.q || search.genre || search.platform);
  const catalogUrl = (() => {
    const p = new URLSearchParams();
    if (search.q) p.set("q", search.q);
    if (search.genre) p.set("genre", search.genre);
    if (search.platform) p.set("platform", search.platform);
    if (search.sort) p.set("sort", search.sort);
    const qs = p.toString();
    return `${ecosystemAbsolute("walkthruism", "/games")}${qs ? `?${qs}` : ""}`;
  })();

  return (
    <>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.games }]} />
      <PageHeader
        eyebrow={t.games.eyebrow}
        title={t.games.title}
        description={t.games.description}
      />

      {wantsCatalog ? (
        <div className="mb-8 rounded-xl border border-border bg-card p-5 text-sm">
          <p className="text-muted-foreground">
            {lang === "id"
              ? "Parameter pencarian katalog (q, genre, platform) mengarah ke Walkthruism sebagai database game global, bukan ranking pribadi di halaman ini."
              : "Catalog search filters (q, genre, platform) belong to the Walkthruism global database rather than personal rankings here."}
          </p>
          <p className="mt-2">
            <a href={catalogUrl} className="font-mono text-xs font-medium text-primary hover:underline">
              {t.games.walkthruismCatalogButton} ↗
            </a>
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          to="/games/rankings"
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          {t.games.rankingsButton}
        </Link>
        <Link
          to="/games/preferences"
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
        >
          {t.games.preferencesButton}
        </Link>
        <Link
          to="/games/categories"
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
        >
          {t.games.categoriesButton}
        </Link>
        <a
          href={ecosystemAbsolute("walkthruism", "/games")}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-secondary px-4 text-xs font-medium text-secondary-foreground hover:border-foreground/30"
        >
          <span>{t.games.walkthruismCatalogButton}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>

      <section className="mt-10 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
          <div>
            <p className="font-mono text-[11px] text-muted-foreground">
              {t.games.leaderboardEyebrow}
            </p>
            <h2 className="mt-1 text-xl font-bold text-foreground">
              {t.games.leaderboardTitle}
            </h2>
          </div>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {t.games.ratedCount.replace("{count}", String(games.length))}
          </span>
        </div>

        <ol className="mt-2 divide-y divide-border/70">
          {overall.map((game, index) => (
            <li key={game.slug} className="flex items-center justify-between gap-4 py-3.5">
              <div className="flex items-center gap-4 min-w-0">
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    index < 3 ? "font-bold text-primary" : "text-muted-foreground"
                  }`}
                >
                  #{String(index + 1).padStart(2, "0")}
                </span>
                <Link
                  to="/games/$slug"
                  params={{ slug: game.slug }}
                  className="truncate text-sm font-semibold text-foreground hover:text-primary transition-colors"
                >
                  {game.title}
                </Link>
              </div>
              <span className="font-mono text-xs font-medium text-foreground tabular-nums shrink-0">
                {game.total} pt
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
          <p className="font-mono text-[11px] font-medium text-foreground">{t.games.bordaHeading}</p>
          <p className="mt-1 leading-relaxed">
            {t.games.bordaBody.replace("{count}", String(rankingCategories.length))}
          </p>
        </div>
      </section>
    </>
  );
}
