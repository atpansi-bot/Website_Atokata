import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Freshness, StatusBadge } from "@/components/status/data-status";
import { projects, statusLabel } from "@/data/projects";
import { getGithubActivity } from "@/lib/functions";
import { pageHead } from "@/lib/seo";
import { formatDateTime } from "@/lib/utils";

export const Route = createFileRoute("/activity")({
  loader: async () => {
    const github = await getGithubActivity();
    return { github };
  },
  head: () =>
    pageHead({
      title: "Aktivitas",
      description: "Aktivitas publik yang memang tersedia: GitHub dan pembaruan proyek.",
      path: "/activity",
    }),
  component: ActivityPage,
});

function ActivityPage() {
  const { github } = Route.useLoaderData();
  const items = github.activity ?? [];

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Aktivitas" }]} />
      <PageHeader
        eyebrow="Aktivitas"
        title="Yang bisa dicek"
        description="Tidak ada umpan yang dikarang. Jika sumber eksternal gagal, statusnya ditampilkan apa adanya."
      />
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-2xl">GitHub</h2>
            <StatusBadge status={github.stats.status} />
          </div>
          <Freshness at={github.stats.fetchedAt} />
          {items.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Tidak ada aktivitas publik yang bisa diambil saat ini. Profil GitHub tetap bisa dibuka.
            </p>
          ) : (
            <ol className="mt-4 space-y-4 border-l border-border pl-4">
              {items.map((item) => (
                <li key={item.id} className="relative">
                  <span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-primary" />
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {item.title}
                    </a>
                  ) : (
                    <span>{item.title}</span>
                  )}
                  {item.detail ? (
                    <p className="text-sm text-muted-foreground">{item.detail}</p>
                  ) : null}
                  {item.at ? (
                    <p className="text-xs text-muted-foreground tabular-nums" suppressHydrationWarning>
                      {formatDateTime(item.at)}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 text-sm">
            <Link to="/social/$platform" params={{ platform: "github" }} className="hover:underline">
              Halaman GitHub
            </Link>
          </p>
        </section>
        <aside className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-serif text-2xl">Proyek</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link to="/projects/$slug" params={{ slug: project.slug }} className="hover:underline">
                  {project.name}
                </Link>
                <p className="text-muted-foreground">
                  {statusLabel[project.status]} · {project.lastUpdateNote}
                </p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </SiteShell>
  );
}
