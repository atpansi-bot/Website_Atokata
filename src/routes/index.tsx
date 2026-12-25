import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ContentCarousel } from "@/components/common/content-carousel";
import { ArtworkFrame } from "@/components/gallery/artwork-frame";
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
              src="/images/atokata-mascot.webp"
              alt="Atokata black cat mascot in white line art"
              width="192"
              height="192"
              fetchPriority="high"
            />
          </div>
          <div className="clean-hero__copy">
            <div>
              
              <h1 id="home-title">Atokata<span>.</span></h1>
              <p>{isId ? "Proyek, gambar, dan catatan." : "Projects, drawings and notes."}</p>
            </div>
            <Link to="/profile" className="clean-profile-link" aria-label={isId ? "Buka profil" : "Open profile"}>{isId ? "Profil" : "Profile"}</Link>
          </div>
        </section>

        <section id="projects" className="clean-section" aria-labelledby="projects-title">
          <header className="clean-section__head">
            <h2 id="projects-title">{isId ? "Proyek" : "Projects"}</h2>
            <Link to="/projects">{isId ? "Semua proyek" : "All projects"} </Link>
          </header>
          <ContentCarousel label={isId ? "Proyek Atokata" : "Atokata projects"} className="clean-project-carousel">
            <a className="content-carousel__item clean-project-card clean-project-card--walk" href={walkthruism.subdomain}>
              <img
                className="clean-project-card__wordmark"
                src="/images/walkthruism-wordmark.webp"
                alt="Walkthruism"
                width={260}
                height={45}
                loading="lazy"
              />
              <div>
                <h3>Walkthruism</h3>
                <p>{isId ? "Katalog game dan panduan." : "Game catalog and guides."}</p>
              </div>
              <span className="clean-card-action">{isId ? "Jelajahi" : "Explore"} </span>
            </a>
            <a className="content-carousel__item clean-project-card clean-project-card--bot" href={botforge.subdomain}>
              <img
                className="clean-project-card__wordmark"
                src="/images/botforge-wordmark.webp"
                alt="BotForge"
                width={260}
                height={83}
                loading="lazy"
              />
              <div>
                <h3>BotForge</h3>
                <p>{isId ? "Perancang alur bot lintas platform." : "Multi-platform bot flow design and portable exports."}</p>
              </div>
              <span className="clean-card-action">{isId ? "Buka workspace" : "Open workspace"} </span>
            </a>
          </ContentCarousel>
        </section>

        <section id="gallery" className="clean-section" aria-labelledby="gallery-title">
          <header className="clean-section__head">
            <h2 id="gallery-title">{isId ? "Gambar" : "Drawings"}</h2>
            <a href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">
              @atart_tm 
            </a>
          </header>
          <ContentCarousel label={isId ? "Galeri gambar Atokata" : "Atokata drawing gallery"} className="clean-art-carousel">
            {art.map((entry, index) => (
              <ArtworkFrame
                key={entry.id}
                artwork={entry}
                priority={index === 0}
                className="content-carousel__item clean-art-embed"
              />
            ))}
          </ContentCarousel>
          <div className="clean-section__foot">
            <Link to="/gallery">{isId ? "Buka arsip gambar" : "Open drawing archive"} </Link>
          </div>
        </section>

        <section id="logbook" className="clean-section clean-notes" aria-labelledby="notes-title">
          <header className="clean-section__head">
            <h2 id="notes-title">{isId ? "Catatan" : "Notes"}</h2>
            <Link to="/logbook">{isId ? "Semua catatan" : "All notes"} </Link>
          </header>
          <div className="clean-note-list">
            {notes.map((entry) => (
              <Link key={entry.slug} to="/logbook/$slug" params={{ slug: entry.slug }} className="clean-note-row">
                <span>{entry.displayTitle}</span>
                <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
                
              </Link>
            ))}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
