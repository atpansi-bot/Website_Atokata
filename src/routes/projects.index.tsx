import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { EcosystemLink } from "@/components/layout/ecosystem-link";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { projects, statusLabel } from "@/data/projects";
import { siteConfig } from "@/data/site";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    ...pageHead({
      title: "Direktori Proyek & Ekosistem Digital",
      description:
        "Katalog sistem dan repositori proyek publik terawat dalam ekosistem Atokata: Walkthruism (Database Video Game Global) dan Botforge (Bengkel Bot).",
      path: "/projects",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `Direktori Proyek · ${siteConfig.name}`,
          description:
            "Katalog sistem dan repositori proyek publik terawat dalam ekosistem Atokata.",
          url: `${siteConfig.canonicalUrl}/projects`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: projects.map((p, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: p.name,
              url: `${siteConfig.canonicalUrl}/projects/${p.slug}`,
              description: p.description,
            })),
          },
        }),
      },
    ],
  }),
  component: ProjectsIndex,
});

function ProjectsIndex() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Proyek" }]} />
      <PageHeader
        eyebrow="Proyek Unggulan"
        title="Direktori Proyek"
        description="Katalog sistem dan repositori proyek publik terawat dalam ekosistem Atokata."
      />
      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project, idx) => {
          const isWalkthruism = project.slug === "walkthruism";
          return (
            <article
              key={project.slug}
              className={`rounded-3xl border-3 border-[#1e2025] bg-card p-6 shadow-[4px_5px_0px_#1e2025] transition-all hover:-translate-y-1`}
            >
              <div className="flex items-start justify-between gap-3 border-b-2 border-dashed border-border pb-3">
                <div>
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                    isWalkthruism ? "bg-sky-100 text-sky-800" : "bg-purple-100 text-purple-800"
                  }`}>
                    {project.category}
                  </span>
                  <h2 className="mt-1 text-2xl font-black text-foreground">{project.name}</h2>
                </div>
                <Badge tone="ok">{statusLabel[project.status]}</Badge>
              </div>

              <p className="mt-4 text-xs font-semibold leading-relaxed text-muted-foreground">{project.description}</p>
              
              <div className="mt-4 rounded-xl border border-border/80 bg-muted/40 p-3 text-xs">
                <span className="font-bold text-foreground">🎯 Tujuan:</span>{" "}
                <span className="text-muted-foreground">{project.purpose}</span>
              </div>

              {/* Shindan Stat Indicators */}
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold">
                <div className="flex items-center justify-between rounded-lg border border-border bg-white px-2.5 py-1.5">
                  <span className="text-muted-foreground">Kesiapan Rilis</span>
                  <span className="text-primary font-black">◎ Siap</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border bg-white px-2.5 py-1.5">
                  <span className="text-muted-foreground">Pemeliharaan</span>
                  <span className="text-emerald-600 font-black">◎ Aktif</span>
                </div>
              </div>

              <div className="mt-4 text-[11px] font-medium text-muted-foreground">
                <span>{project.developmentState}</span> · <span>Pembaruan: {formatDate(project.lastUpdate)}</span>
                <p className="mt-0.5 text-muted-foreground/80">{project.lastUpdateNote}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-dashed border-border pt-4">
                <Link
                  to="/projects/$slug"
                  params={{ slug: project.slug }}
                  className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white shadow-2xs hover:opacity-90 active:scale-95"
                >
                  Detail Info
                </Link>
                <EcosystemLink
                  site={project.slug}
                  className="rounded-full border border-border bg-white px-4 py-1.5 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95"
                >
                  Buka Rumah ↗
                </EcosystemLink>
                <a
                  href={project.subdomain}
                  className="ml-auto text-xs font-mono font-medium text-muted-foreground hover:text-primary hover:underline"
                  rel="noopener noreferrer"
                >
                  {project.subdomain.replace("https://", "")}
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
