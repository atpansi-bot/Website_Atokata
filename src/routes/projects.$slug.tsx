import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { getProject, statusLabel } from "@/data/projects";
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
        title: "Proyek",
        description: "Detail proyek ekosistem Atokata.",
        path: "/projects",
      });
    }

    const dynamicTitle = `${project.name} – ${project.category}`;
    const dynamicDesc = `${project.description} ${project.purpose}`.trim().slice(0, 155);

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
          children: JSON.stringify(createProjectJsonLd(project)),
        },
      ],
    };
  },
  component: ProjectDetail,
});

function ProjectDetail() {
  const { project } = Route.useLoaderData();
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Beranda", to: "/" },
          { label: "Proyek", to: "/projects" },
          { label: project.name },
        ]}
      />
      <PageHeader
        eyebrow={project.category}
        title={project.name}
        description={project.description}
        actions={<Badge tone="ok">{statusLabel[project.status]}</Badge>}
      />
      <article className="grid max-w-3xl gap-6 text-muted-foreground">
        <p>{project.longDescription}</p>
        <p>{project.purpose}</p>
        <p>{project.developmentState}</p>
        <p className="text-sm">
          Teknologi yang ditampilkan di permukaan publik: {project.technology.join(", ")}. Tidak ada
          tumpukan fiktif di balik itu.
        </p>
        <p className="text-sm">
          Diperbarui {formatDate(project.lastUpdate)}. {project.lastUpdateNote}
        </p>
        <div className="flex flex-wrap gap-3 text-sm text-foreground">
          <Link to={project.href as "/walkthruism" | "/botforge"} className="hover:underline">
            Buka rumah proyek
          </Link>
          <a href={project.subdomain} rel="noopener noreferrer" className="hover:underline">
            {project.subdomain}
          </a>
        </div>
      </article>
    </>
  );
}
