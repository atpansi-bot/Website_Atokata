import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { galleryArtworks, localizeGalleryArtwork } from "@/data/gallery";
import { filterLogbookEntries, localizeLogbookEntry } from "@/data/logbook";
import { localizeProject, projects } from "@/data/projects";
import { pageHead, personJsonLd, websiteJsonLd } from "@/lib/seo";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

export const Route = createFileRoute("/")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site === "walkthruism") throw redirect({ to: "/walkthruism" });
    if (site === "help") throw redirect({ to: "/help" });
    if (site === "botforge") throw redirect({ to: "/botforge" });
    return { site: "main" as const };
  },
  head: () => ({
    ...pageHead({
      title: "Atokata",
      description: "Projects, drawings, and field notes by Atokata.",
      path: "/",
    }),
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(personJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(websiteJsonLd) },
    ],
  }),
  component: Home,
});

function Home() {
  const { lang } = useI18n();
  const isId = lang === "id";
  const art = galleryArtworks.slice(0, 3).map((entry) => localizeGalleryArtwork(entry, lang));
  const notes = filterLogbookEntries({ includeArchived: false })
    .slice(0, 3)
    .map((entry) => localizeLogbookEntry(entry, lang));
  const localizedProjects = projects.map((project) => localizeProject(project, lang));
  const walkthruism = localizedProjects.find((project) => project.slug === "walkthruism")!;
  const botforge = localizedProjects.find((project) => project.slug === "botforge")!;

  return (
    <SiteShell variant="main">
      <div className="clean-page clean-home">
        <section className="clean-hero" aria-labelledby="home-title">
          <div className="clean-hero__visual">
            <img
              src="/images/atart-header-collage.webp"
              alt="Selected drawings from the ATART archive"
              width="1200"
              height="360"
              fetchPriority="high"
            />
          </div>
          <div className="clean-hero__copy">
            <div>
              <p className="clean-eyebrow">PERSONAL ARCHIVE</p>
              <h1 id="home-title">Atokata<span>.</span></h1>
              <p>{isId ? "Proyek. Gambar. Catatan." : "Projects. Drawings. Notes."}</p>
            </div>
            <Link to="/profile" className="clean-icon-link" aria-label={isId ? "Buka profil" : "Open profile"}>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section id="projects" className="clean-section" aria-labelledby="projects-title">
          <header className="clean-section__head">
            <h2 id="projects-title">{isId ? "Proyek" : "Projects"}</h2>
            <Link to="/projects">{isId ? "Semua proyek" : "All projects"} <ArrowUpRight aria-hidden="true" /></Link>
          </header>
          <div className="clean-project-grid">
            <a className="clean-project-card clean-project-card--walk" href={walkthruism.subdomain}>
              <div className="clean-project-card__top"><span>01</span><ArrowUpRight aria-hidden="true" /></div>
              <h3>Walkthruism</h3>
              <p>{isId ? "Katalog game dan panduan." : "Game catalog and guides."}</p>
              <span className="clean-card-action">{isId ? "Jelajahi" : "Explore"} <ArrowUpRight aria-hidden="true" /></span>
            </a>
            <a className="clean-project-card clean-project-card--bot" href={botforge.subdomain}>
              <div className="clean-project-card__top"><span>02</span><ArrowUpRight aria-hidden="true" /></div>
              <h3>Botforge</h3>
              <p>{isId ? "Alat Discord untuk komunitas." : "Discord tools for communities."}</p>
              <span className="clean-card-action">{isId ? "Buka workspace" : "Open workspace"} <ArrowUpRight aria-hidden="true" /></span>
            </a>
          </div>
        </section>

        <section id="gallery" className="clean-section" aria-labelledby="gallery-title">
          <header className="clean-section__head">
            <h2 id="gallery-title">{isId ? "Gambar" : "Drawings"}</h2>
            <a href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">
              @atart_tm <ArrowUpRight aria-hidden="true" />
            </a>
          </header>
          <div className="clean-art-grid">
            {art.map((entry, index) => (
              <a
                className={"clean-art-card clean-art-card--" + (index + 1)}
                key={entry.id}
                href={entry.sourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={(isId ? "Lihat gambar: " : "View drawing: ") + entry.displayTitle}
              >
                <span>{entry.figureCode}</span>
                <strong>{entry.displayTitle}</strong>
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
          <div className="clean-section__foot">
            <Link to="/gallery">{isId ? "Buka arsip gambar" : "Open drawing archive"} <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="logbook" className="clean-section clean-notes" aria-labelledby="notes-title">
          <header className="clean-section__head">
            <h2 id="notes-title">{isId ? "Catatan" : "Notes"}</h2>
            <Link to="/logbook">{isId ? "Semua catatan" : "All notes"} <ArrowUpRight aria-hidden="true" /></Link>
          </header>
          <div className="clean-note-list">
            {notes.map((entry) => (
              <Link key={entry.slug} to="/logbook/$slug" params={{ slug: entry.slug }} className="clean-note-row">
                <span>{entry.displayTitle}</span>
                <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
