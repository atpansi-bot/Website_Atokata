import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { localizeProject, projects } from "@/data/projects";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/projects")({
  head: () =>
    pageHead({
      title: "Project Help",
      description: "Documentation and access notes for Walkthruism and Botforge.",
      path: "/help/projects",
    }),
  component: HelpProjects,
});

function HelpProjects() {
  const { lang, t } = useI18n();

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.mainHub, href: "https://atokata.my.id" },
          { label: t.nav.help, to: "/help" },
          { label: t.nav.projects },
        ]}
      />
      <PageHeader
        eyebrow={t.nav.projects}
        title="Walkthruism & Botforge"
        description={resolveLocalized(
          lang,
          "Each project maintains its own workspace. This page summarizes how to reach them and what they cover.",
          "Masing-masing proyek berdiri sebagai ruang kerja terpisah. Halaman ini merangkum cara membukanya dan cakupannya.",
        )}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((raw) => {
          const project = localizeProject(raw, lang);
          return (
            <article key={project.slug} className="rounded-xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">{project.statusText}</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground">{project.name}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{project.displayLongDescription}</p>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <Link to={project.href as "/walkthruism" | "/botforge"} className="hover:underline">
                  {t.projects.openProjectPage}
                </Link>
                <Link to="/help/contact" className="hover:underline">
                  {resolveLocalized(lang, "Ask about this project", "Kirim pertanyaan soal proyek ini")}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
