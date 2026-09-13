import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { projects, statusLabel } from "@/data/projects";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/projects")({
  head: () =>
    pageHead({
      title: "Bantuan proyek",
      description: "Bantuan untuk Walkthruism dan Botforge.",
      path: "/help/projects",
    }),
  component: HelpProjects,
});

function HelpProjects() {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Hub Atokata", href: "https://atokata.my.id" },
          { label: "Bantuan", to: "/help" },
          { label: "Proyek" },
        ]}
      />
      <PageHeader
        eyebrow="Proyek"
        title="Walkthruism dan Botforge"
        description="Rumah proyek adalah situs terpisah. Halaman ini hanya menjelaskan cara membukanya dan apa yang tersedia."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <article key={project.slug} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
            <p className="text-xs text-muted-foreground">{statusLabel[project.status]}</p>
            <h2 className="mt-1 font-serif text-2xl">{project.name}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{project.longDescription}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link to={project.href as "/walkthruism" | "/botforge"} className="hover:underline">
                Rumah proyek
              </Link>
              <Link to="/help/contact" className="hover:underline">
                Hubungi soal proyek ini
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
