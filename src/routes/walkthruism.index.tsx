import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { wtStats } from "@/lib/walkthruism/functions";
import { highlightGames, recentActivity } from "@/data/walkthruism/activity-log";
import { getProject } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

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
      title: "Walkthruism · Game Archive & Guides",
      description: project.descriptionEn,
      path: "/walkthruism",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          createProjectJsonLd({
            ...project,
            description: project.descriptionEn,
          }),
        ),
      },
    ],
  }),
  component: WalkthruismHome,
});

function WalkthruismHome() {
  const { stats, highlights, activity } = Route.useLoaderData();
  const { lang, t } = useI18n();

  const directoryLinks = [
    { to: "/walkthruism/genres", label: t.walkthruism.genresCount },
    { to: "/walkthruism/platforms", label: t.nav.platforms },
    { to: "/walkthruism/developers", label: t.nav.developers },
    { to: "/walkthruism/publishers", label: t.nav.publishers },
    { to: "/walkthruism/studios", label: t.walkthruism.studiosLabel },
    { to: "/walkthruism/engines", label: t.nav.engines },
    { to: "/walkthruism/releases", label: t.nav.releases },
    { to: "/walkthruism/updates", label: t.nav.updates },
  ] as const;

  return (
    <>
      <PageHeader
        eyebrow={`${t.walkthruism.title} · ${t.walkthruism.subtitle}`}
        title={project.name}
        description={t.walkthruism.desc}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/walkthruism/games"
              className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
            >
              {t.walkthruism.searchButton}
            </Link>
            <Link
              to="/walkthruism/guides"
              className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {t.walkthruism.guidesButton}
            </Link>
          </div>
        }
      />

      {/* Catalog Overview */}
      <section aria-labelledby="stats-heading">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2 id="stats-heading" className="text-base font-bold text-foreground">
            {t.walkthruism.statsHeading}
          </h2>
          {stats.generatedAt ? (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatDate(stats.generatedAt, lang)}
            </span>
          ) : null}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: t.walkthruism.gamesCount, value: stats.games },
            { label: t.walkthruism.genresCount, value: stats.genres },
            { label: t.walkthruism.platformsCount, value: stats.platforms },
            { label: t.walkthruism.guidesCount, value: stats.guides },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-border bg-card p-4">
              <dt className="font-mono text-[11px] text-muted-foreground">{item.label}</dt>
              <dd className="mt-1.5 font-mono text-2xl font-bold text-foreground tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Catalog Directory Doorway */}
      <section className="mt-10 rounded-xl border border-border bg-card p-5" aria-labelledby="directory-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="directory-heading" className="text-base font-bold text-foreground">
            {t.walkthruism.directoryHeading}
          </h2>
          <Link to="/walkthruism/taxonomy" className="font-mono text-xs text-primary hover:underline">
            {t.nav.taxonomy} ↗
          </Link>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">{t.walkthruism.directoryDesc}</p>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {directoryLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Games */}
      <section className="mt-12" aria-labelledby="highlights-heading">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2 id="highlights-heading" className="text-lg font-bold text-foreground">
            {t.walkthruism.featuredHeading}
          </h2>
          <Link to="/walkthruism/games" className="font-mono text-xs text-primary hover:underline">
            {t.walkthruism.allGamesLink} ↗
          </Link>
        </div>

        {highlights.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">{t.walkthruism.noFeatured}</p>
        ) : (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {highlights.map((g) => (
              <li
                key={g.slug}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <Link
                      to="/walkthruism/games/$slug"
                      params={{ slug: g.slug }}
                      className="text-base font-bold text-foreground hover:text-primary transition-colors"
                    >
                      {g.title}
                    </Link>
                    {g.metacritic != null ? (
                      <span className="font-mono text-xs font-semibold text-foreground tabular-nums shrink-0">
                        MC {g.metacritic}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                    {g.developer} · {g.release_year}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 font-mono text-xs text-primary">
                  <span>{t.common.viewDetails}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Recent Activity */}
      <section className="mt-12" aria-labelledby="log-heading">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2 id="log-heading" className="text-lg font-bold text-foreground">
            {t.walkthruism.recentActivityHeading}
          </h2>
          <Link to="/walkthruism/guides" className="font-mono text-xs text-primary hover:underline">
            {t.walkthruism.allGuidesLink} ↗
          </Link>
        </div>

        <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
          {activity.map((entry) => (
            <li key={entry.id} className="p-5">
              <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                <span className="text-foreground font-medium">{entry.kind}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatDate(entry.at, lang)}</span>
              </div>
              {entry.href?.startsWith("/walkthruism/games/") && entry.gameSlug ? (
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: entry.gameSlug }}
                  className="mt-1.5 block text-sm font-bold text-foreground hover:text-primary transition-colors"
                >
                  {entry.title}
                </Link>
              ) : (
                <p className="mt-1.5 text-sm font-bold text-foreground">{entry.title}</p>
              )}
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{entry.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
