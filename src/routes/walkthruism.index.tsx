import { Link, createFileRoute } from "@tanstack/react-router";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { wtStats } from "@/lib/walkthruism/functions";
import { highlightGames, recentActivity } from "@/data/walkthruism/activity-log";
import { getProject } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { DataFreshnessCard } from "@/components/walkthruism/data-freshness";

const project = getProject("walkthruism")!;

export const Route = createFileRoute("/walkthruism/")({
  loader: async () => {
    const s = await wtStats();
    return {
      stats: s,
      highlights: highlightGames(6),
      activity: recentActivity(3),
    };
  },
  head: () => ({
    ...pageHead({
      title: "Walkthruism – Game Database & Guides",
      description: project.description,
      path: "/walkthruism",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(createProjectJsonLd(project)),
      },
    ],
  }),
  component: WalkthruismHome,
});

function WalkthruismHome() {
  const { stats, highlights, activity } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      {/* Walkthruism Header Card */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-border/90 bg-card p-6 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-950/40 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
            {t.walkthruism.title}
          </span>
          <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-3 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {t.common.online}
          </span>
        </div>

        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-foreground sm:text-5xl">
              {project.name}
            </h1>
            <p className="mt-2 text-sm font-semibold text-sky-600 dark:text-sky-400">
              {t.walkthruism.subtitle}
            </p>
            <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted-foreground">
              {t.walkthruism.desc}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to="/walkthruism/games"
            className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-90 active:scale-95"
          >
            {t.walkthruism.searchButton}
          </Link>
          <Link
            to="/walkthruism/guides"
            className="rounded-full border border-border bg-background/60 px-5 py-2 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary active:scale-95"
          >
            {t.walkthruism.guidesButton}
          </Link>
        </div>
      </div>

      {/* Catalog Stats */}
      <section className="mt-10" aria-labelledby="stats-heading">
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <h2 id="stats-heading" className="text-lg font-bold text-foreground">
              {t.walkthruism.statsHeading}
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">
            {stats.generatedAt ? new Date(stats.generatedAt).toLocaleDateString() : ""}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: t.walkthruism.gamesCount, value: stats.games, color: "border-sky-300 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/20 text-sky-900 dark:text-sky-200" },
            { label: t.walkthruism.genresCount, value: stats.genres, color: "border-purple-300 dark:border-purple-800 bg-purple-50/40 dark:bg-purple-950/20 text-purple-900 dark:text-purple-200" },
            { label: t.walkthruism.platformsCount, value: stats.platforms, color: "border-orange-300 dark:border-orange-800 bg-orange-50/40 dark:bg-orange-950/20 text-orange-900 dark:text-orange-200" },
            { label: t.walkthruism.guidesCount, value: stats.guides, color: "border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200" },
          ].map((item) => (
            <div key={item.label} className={`rounded-2xl border-2 p-4 shadow-2xs ${item.color}`}>
              <dt className="text-xs font-semibold uppercase tracking-wider opacity-80">{item.label}</dt>
              <dd className="mt-1 font-mono text-2xl font-black tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>

        {/* Data Freshness Details */}
        <div className="mt-6">
          <DataFreshnessCard freshness={stats} />
        </div>
      </section>

      {/* Featured Games */}
      <section className="mt-12" aria-labelledby="highlights-heading">
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <h2 id="highlights-heading" className="text-lg font-bold text-foreground">
              Featured Games
            </h2>
          </div>
          <Link to="/walkthruism/games" className="text-xs font-semibold text-primary hover:underline">
            All games ↗
          </Link>
        </div>

        {highlights.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">
            No games featured yet.
          </p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {highlights.map((g) => (
              <li
                key={g.slug}
                className="rounded-2xl border-2 border-border/80 bg-card p-4 shadow-xs transition-all hover:border-primary/60 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to="/walkthruism/games/$slug"
                      params={{ slug: g.slug }}
                      className="text-base font-bold text-foreground hover:text-primary transition-colors"
                    >
                      {g.title}
                    </Link>
                    {g.metacritic != null ? (
                      <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                        MC {g.metacritic}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {g.developer} · {g.release_year}
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-border/70 flex items-center justify-between text-xs font-semibold text-primary">
                  <span>{t.common.viewDetails}</span>
                  <span>→</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Recent Activity */}
      <section className="mt-12" aria-labelledby="log-heading">
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <h2 id="log-heading" className="text-lg font-bold text-foreground">
              Recent Activity
            </h2>
          </div>
          <Link to="/walkthruism/guides" className="text-xs font-semibold text-primary hover:underline">
            All guides ↗
          </Link>
        </div>

        <ul className="mt-5 space-y-3">
          {activity.map((entry) => (
            <li key={entry.id} className="rounded-2xl border border-border/80 bg-card p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-muted-foreground">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-foreground">
                  {entry.kind}
                </span>
                <span>
                  {new Date(entry.at).toLocaleDateString()}
                </span>
              </div>
              {entry.href?.startsWith("/walkthruism/games/") && entry.gameSlug ? (
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: entry.gameSlug }}
                  className="mt-2 block text-sm font-bold text-foreground hover:text-primary transition-colors"
                >
                  {entry.title}
                </Link>
              ) : (
                <p className="mt-2 text-sm font-bold text-foreground">{entry.title}</p>
              )}
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{entry.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
