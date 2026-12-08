import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Freshness, StatusBadge } from "@/components/status/data-status";
import { localizeProject, projects } from "@/data/projects";
import { getGithubActivity } from "@/lib/functions";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { formatDateTime } from "@/lib/utils";

export const Route = createFileRoute("/activity")({
  loader: async () => {
    const github = await getGithubActivity();
    return { github };
  },
  head: () =>
    pageHead({
      title: "Activity",
      description: "Public activity available from GitHub alongside project update notes.",
      path: "/activity",
    }),
  component: ActivityPage,
});

function ActivityPage() {
  const { github } = Route.useLoaderData();
  const { lang, t } = useI18n();
  const items = github.activity ?? [];
  const localizedProjects = projects.map((p) => localizeProject(p, lang));

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.activity }]} />
      <PageHeader
        eyebrow={t.activity.eyebrow}
        title={t.activity.title}
        description={t.activity.description}
      />
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <h2 className="text-lg font-bold text-foreground">GitHub</h2>
            <StatusBadge status={github.stats.status} />
          </div>
          <Freshness at={github.stats.fetchedAt} />
          {items.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">{t.activity.emptyGithub}</p>
          ) : (
            <ol className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
              {items.map((item, idx) => (
                <li key={item.id} className="p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      0{idx + 1}
                    </span>
                    {item.at ? (
                      <span
                        className="font-mono text-[11px] text-muted-foreground tabular-nums"
                        suppressHydrationWarning
                      >
                        {formatDateTime(item.at, lang)}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1">
                    {item.href ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {item.title}
                      </a>
                    ) : (
                      <span className="text-sm font-semibold text-foreground">{item.title}</span>
                    )}
                  </div>
                  {item.detail ? (
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 font-mono text-xs">
            <Link to="/social/$platform" params={{ platform: "github" }} className="text-primary hover:underline">
              {t.activity.githubLink} ↗
            </Link>
          </p>
        </section>

        <aside className="rounded-xl border border-border bg-card p-6 h-fit">
          <h2 className="border-b border-border pb-3 text-base font-bold text-foreground">
            {t.activity.projectsSidebar}
          </h2>
          <ul className="mt-4 divide-y divide-border/70 text-xs">
            {localizedProjects.map((project) => (
              <li key={project.slug} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <Link
                    to="/projects/$slug"
                    params={{ slug: project.slug }}
                    className="font-semibold text-foreground hover:text-primary"
                  >
                    {project.name}
                  </Link>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {project.statusText}
                  </span>
                </div>
                <p className="mt-1 text-muted-foreground leading-relaxed">
                  {project.displayLastUpdateNote}
                </p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </SiteShell>
  );
}
