import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { MakerContextBlock } from "@/components/common/maker-context-block";
import { Badge } from "@/components/ui/badge";
import { getProject, localizeProject } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return { project };
  },
  head: ({ loaderData }) => {
    const project = loaderData?.project;
    if (!project) {
      return pageHead({
        title: "Projects",
        description: "Technical breakdown of projects in the Atokata ecosystem.",
        path: "/projects",
      });
    }

    const dynamicTitle = `${project.name} · ${project.category}`;
    const dynamicDesc = `${project.descriptionEn} ${project.purposeEn}`.trim().slice(0, 155);

    return {
      ...pageHead({
        title: dynamicTitle,
        description: dynamicDesc,
        path: `/projects/${project.slug}`,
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
    };
  },
  component: ProjectDetail,
});

function ProjectDetail() {
  const { project: rawProject } = Route.useLoaderData();
  const { lang, t } = useI18n();
  const project = localizeProject(rawProject, lang);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.home, to: "/" },
          { label: t.nav.projects, to: "/projects" },
          { label: project.name },
        ]}
      />
      <PageHeader
        eyebrow={`${project.category} · ${t.common.updated} ${formatDate(project.lastUpdate, lang)}`}
        title={project.name}
        description={project.displayDescription}
        actions={<Badge tone={project.releaseStage === "experimental" ? "warn" : "ok"}>{project.releaseStageText}</Badge>}
      />

      <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Left: Overview & Architecture Notes */}
        <article className="space-y-10">
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">{t.projects.summaryHeading}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.displayLongDescription}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              <strong className="font-semibold text-foreground">{t.projects.mainGoalLabel}</strong>{" "}
              {project.displayPurpose}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {project.displayDevelopmentState}
            </p>
            <MakerContextBlock note={project.displayContextNote} className="mt-4" />
          </section>

          <section className="border-t border-border pt-8">
            <h2 className="text-lg font-bold text-foreground">{t.projects.architectureHeading}</h2>
            <ol className="mt-4 space-y-4">
              {project.displayArchitectureNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex gap-4 rounded-xl border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground"
                >
                  <span className="font-mono text-xs font-semibold text-primary tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-t border-border pt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold text-foreground">
                {t.projects.experimentsRelatedHeading}
              </h2>
              <Link to="/lab" className="font-mono text-xs text-primary hover:underline whitespace-nowrap shrink-0">
                {t.projects.openLabButton} →
              </Link>
            </div>
            <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
              {project.displayExperiments.map((exp) => (
                <div
                  key={exp.title}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-mono text-[11px] text-muted-foreground">{exp.kind}</p>
                    <h3 className="text-sm font-bold text-foreground">{exp.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{exp.summary}</p>
                  </div>
                  {exp.href ? (
                    <Link
                      to={exp.href as never}
                      className="inline-flex min-h-9 items-center gap-1 font-mono text-xs text-primary hover:underline shrink-0"
                    >
                      <span>{t.common.open}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </article>

        {/* Right: Technical Stack Rationale & Access */}
        <aside className="space-y-8">
          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-sm font-bold text-foreground">{t.projects.stackTitle}</h2>
            <dl className="mt-4 divide-y divide-border/70">
              {project.displayStackDetails.map((item) => (
                <div key={item.layer} className="py-3.5 first:pt-0 last:pb-0">
                  <dt className="font-mono text-[11px] text-muted-foreground">{item.layer}</dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">{item.choice}</dd>
                  <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.rationale}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-sm font-bold text-foreground">{t.projects.releaseTitle}</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {project.displayLastUpdateNote}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                to={project.href as "/walkthruism" | "/botforge"}
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
              >
                {t.projects.openProjectPage}
              </Link>
              <a
                href={project.subdomain}
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-4 font-mono text-xs text-foreground hover:bg-secondary"
              >
                <span>{project.subdomain.replace("https://", "")}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
