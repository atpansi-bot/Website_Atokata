import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { EcosystemLink } from "@/components/layout/ecosystem-link";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { labItems } from "@/data/lab";
import { localizeProject, projects } from "@/data/projects";
import { siteConfig } from "@/data/site";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    ...pageHead({
      title: "Projects & Technical Breakdown",
      description:
        "Project notes, implementation details, and release status for Walkthruism and Botforge.",
      path: "/projects",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `Projects · ${siteConfig.name}`,
          description:
            "Projects maintained under Atokata, with release stage stated per project.",
          url: `${siteConfig.canonicalUrl}/projects`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: projects.map((p, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: p.name,
              url: `${siteConfig.canonicalUrl}/projects/${p.slug}`,
              description: p.descriptionEn,
            })),
          },
        }),
      },
    ],
  }),
  component: ProjectsIndex,
});

function ProjectsIndex() {
  const { lang, t } = useI18n();
  const localizedProjects = projects.map((p) => localizeProject(p, lang));

  return (
    <>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.projects }]} />
      <PageHeader
        eyebrow={t.projects.eyebrow}
        title={t.projects.title}
        description={t.projects.description}
        actions={
          <Link
            to="/logbook"
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:border-foreground/35 whitespace-nowrap shrink-0"
          >
            {t.projects.logbookButton} ↗
          </Link>
        }
      />

      {/* Core Projects Showcase */}
      <section aria-labelledby="core-projects-heading">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 id="core-projects-heading" className="text-lg font-bold text-foreground">
            {t.projects.coreHeading}
          </h2>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {t.projects.activeCount.replace("{count}", String(localizedProjects.length))}
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {localizedProjects.map((project) => (
            <article
              key={project.slug}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
            >
              <div>
                <div className="flex items-start justify-between gap-3 border-b border-border/80 pb-4">
                  <div>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {project.category}
                    </p>
                    <h3 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                      <Link
                        to="/projects/$slug"
                        params={{ slug: project.slug }}
                        className="hover:text-primary transition-colors"
                      >
                        {project.name}
                      </Link>
                    </h3>
                  </div>
                  <Badge tone={project.releaseStage === "experimental" ? "warn" : "ok"}>{project.releaseStageText}</Badge>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-foreground/90">
                  {project.displayDescription}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                  {project.displayContextNote.why}
                </p>

                <div className="mt-5 border-t border-border/60 pt-4 font-mono text-[11px] text-muted-foreground">
                  <span>{project.technology.join(" / ")}</span>
                  <span className="mx-2">·</span>
                  <span className="tabular-nums">
                    {t.common.updated}: {formatDate(project.lastUpdate, lang)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <Link
                  to="/projects/$slug"
                  params={{ slug: project.slug }}
                  className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  {t.projects.readBreakdown}
                </Link>
                <EcosystemLink
                  site={project.slug}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-secondary whitespace-nowrap shrink-0"
                >
                  <span>{t.common.openSite}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </EcosystemLink>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Clean Doorway to Dedicated Lab Space */}
      <section className="mt-14 border-t border-border pt-10" aria-labelledby="lab-doorway-heading">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {t.nav.lab} · {t.lab.itemsCount.replace("{count}", String(labItems.length))}
            </p>
            <h2 id="lab-doorway-heading" className="mt-1 text-lg font-bold text-foreground">
              {t.projects.labDoorwayTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {t.projects.labDoorwayDesc}
            </p>
          </div>
          <Link
            to="/lab"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-background px-5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary whitespace-nowrap shrink-0"
          >
            <span>{t.projects.openLabButton}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
