import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { EcosystemLink } from "@/components/layout/ecosystem-link";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { projects, statusLabel } from "@/data/projects";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const Route = createFileRoute("/projects/")({
  head: () =>
    pageHead({
      title: "Proyek",
      description: "Direktori proyek publik Atokata: Walkthruism dan Botforge.",
      path: "/projects",
    }),
  component: ProjectsIndex,
});

function ProjectsIndex() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Proyek" }]} />
      <PageHeader
        eyebrow="Proyek"
        title="Direktori"
        description="Dua proyek aktif. Status berasal dari dataset, bukan dari angka yang dikarang."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <article key={project.slug} className="rounded-2xl bg-card p-6 shadow-[var(--shadow-border)]">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-serif text-3xl">{project.name}</h2>
              <Badge tone="ok">{statusLabel[project.status]}</Badge>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{project.category}</p>
            <p className="mt-4 text-sm text-muted-foreground">{project.description}</p>
            <p className="mt-3 text-sm">{project.purpose}</p>
            <p className="mt-4 text-xs text-muted-foreground">
              {project.developmentState} · Diperbarui {formatDate(project.lastUpdate)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{project.lastUpdateNote}</p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <Link to="/projects/$slug" params={{ slug: project.slug }} className="hover:underline">
                Detail
              </Link>
              <EcosystemLink site={project.slug} className="hover:underline">
                Rumah proyek
              </EcosystemLink>
              <a href={project.subdomain} className="hover:underline" rel="noopener noreferrer">
                {project.subdomain.replace("https://", "")}
              </a>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
