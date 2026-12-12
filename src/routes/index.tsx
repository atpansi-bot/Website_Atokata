import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { ArtworkFrame } from "@/components/gallery/artwork-frame";
import { galleryArtworks, localizeGalleryArtwork } from "@/data/gallery";
import { filterLogbookEntries, localizeLogbookEntry } from "@/data/logbook";
import { profile } from "@/data/profile";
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
      title: "Atokata — Tools, Games & Drawings",
      description: profile.statement,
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
  const leadArtwork = localizeGalleryArtwork(galleryArtworks[0], lang);
  const selectedArtworks = galleryArtworks.slice(1, 3).map((art) => localizeGalleryArtwork(art, lang));
  const latestNotes = filterLogbookEntries({ includeArchived: false })
    .slice(0, 3)
    .map((entry) => localizeLogbookEntry(entry, lang));
  const localizedProjects = projects.map((project) => localizeProject(project, lang));

  const copy = isId
    ? {
        tagline: "ALAT WEB KECIL, CATATAN GAME, DAN GAMBAR.",
        about: "ARSIP PERSONAL",
        aboutTitle: "Arsip Atokata",
        aboutLead: "Praktik personal yang terus berjalan.",
        aboutDescription: profile.identityId,
        aboutLink: "Baca profil",
        help: "Pusat bantuan",
        gallery: "ARSIP VISUAL",
        galleryTitle: "Galeri",
        galleryDescription: "Dari buku gambar: karya dari akun khusus @atart_tm. Tanggal dan tautan mengarah ke unggahan asli.",
        drawingArchive: "ARSIP GAMBAR",
        galleryFeatureTitle: "Dari buku gambar",
        viewOriginal: "Lihat karya asli",
        allArtwork: "Lihat seluruh arsip gambar",
        notes: "CATATAN LAPANGAN",
        notesTitle: "Catatan terbaru",
        notesDescription: "Catatan teknis, perjalanan, dan hal-hal yang sedang dipelajari.",
        allNotes: "Semua catatan",
        projects: "DALAM PENGERJAAN",
        projectsTitle: "Proyek",
        projectsDescription: "Perangkat kecil, katalog game, dan arsip visual.",
        open: "Buka",
      }
    : {
        tagline: "SMALL WEB TOOLS, GAME NOTES, & DRAWINGS.",
        about: "PERSONAL ARCHIVE",
        aboutTitle: "Atokata Archive",
        aboutLead: "An ongoing personal practice.",
        aboutDescription: profile.identity,
        aboutLink: "Read the profile",
        help: "Help Center",
        gallery: "VISUAL ARCHIVE",
        galleryTitle: "Gallery",
        galleryDescription: "From the sketchbook: work from the dedicated @atart_tm account. Dates and links point back to the original posts.",
        drawingArchive: "DRAWING ARCHIVE",
        galleryFeatureTitle: "From the sketchbook",
        viewOriginal: "View original",
        allArtwork: "View the complete artwork archive",
        notes: "FIELD NOTES",
        notesTitle: "Recent writing",
        notesDescription: "Technical notes, journeys, and things currently being learned.",
        allNotes: "All field notes",
        projects: "WORK IN PROGRESS",
        projectsTitle: "Projects",
        projectsDescription: "A small set of tools, game references, and visual work.",
        open: "Open",
      };

  const projectRows = localizedProjects.map((project, index) => ({
    key: project.slug,
    number: String(index + 1).padStart(2, "0"),
    type: index === 0
      ? (isId ? "KATALOG GAME" : "GAME CATALOG")
      : (isId ? "ALAT KOMUNITAS" : "COMMUNITY TOOLS"),
    title: project.name,
    description: project.displayDescription,
    href: project.subdomain,
    external: true,
  }));

  const artRow = {
    key: "atart",
    number: String(projectRows.length + 1).padStart(2, "0"),
    type: isId ? "ARSIP GAMBAR" : "DRAWING ARCHIVE",
    title: "ATART",
    description: isId
      ? "Arsip unggahan dari akun gambar @atart_tm."
      : "A post archive from the @atart_tm drawing account.",
    href: "/gallery",
    external: false,
  };

  return (
    <SiteShell>
      <div className="studio-home">
        <div className="studio-masthead">
          <span>{copy.tagline}</span>
          <a href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">
            @ATART_TM <ArrowUpRight aria-hidden="true" />
          </a>
        </div>

        <section className="studio-about" aria-labelledby="studio-about-title">
          <div className="studio-about__heading">
            <span className="studio-section-number">01 / {copy.about}</span>
            <h1 id="studio-about-title">{copy.aboutTitle}</h1>
          </div>
          <div className="studio-about__body">
            <p className="studio-about__lead">{copy.aboutLead}</p>
            <div>
              <p>{copy.aboutDescription}</p>
              <div className="studio-about__links">
                <Link to="/profile">{copy.aboutLink}<ArrowUpRight aria-hidden="true" /></Link>
                <a href="https://help.atokata.id/" target="_blank" rel="noreferrer noopener">
                  {copy.help}<ArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="studio-archive" aria-labelledby="studio-archive-title">
          <div className="studio-section-heading">
            <div>
              <span className="studio-section-number">02 / {copy.gallery}</span>
              <h2 id="studio-archive-title">{copy.galleryTitle}</h2>
            </div>
            <div className="studio-archive__intro">
              <p>{copy.galleryDescription}</p>
              <a href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">
                @ATART_TM <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="studio-gallery-layout">
            <figure className="studio-gallery-feature">
              <div className="studio-gallery-feature__media">
                <ArtworkFrame artwork={leadArtwork} priority className="studio-artwork-frame" />
              </div>
              <figcaption>
                <span>{leadArtwork.figureCode} / {copy.drawingArchive}</span>
                <h3>{copy.galleryFeatureTitle}</h3>
                <p>ATART · {leadArtwork.displayDate}</p>
                <a href={leadArtwork.sourceUrl} target="_blank" rel="noreferrer noopener">
                  {copy.viewOriginal}<ArrowUpRight aria-hidden="true" />
                </a>
              </figcaption>
            </figure>

            <div className="studio-gallery-list">
              {selectedArtworks.map((artwork) => (
                <article className="studio-gallery-row" key={artwork.id}>
                  <div className="studio-gallery-row__meta">
                    <span>{artwork.figureCode} / {copy.drawingArchive}</span>
                    <span>{artwork.displayDate}</span>
                  </div>
                  <h3>{artwork.displayTitle}</h3>
                  <p>{isId ? "Unggahan asli dari akun @atart_tm." : "Original post from the @atart_tm account."}</p>
                  <a href={artwork.sourceUrl} target="_blank" rel="noreferrer noopener">
                    {copy.viewOriginal}<ArrowUpRight aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </div>

          <div className="studio-archive__all">
            <Link to="/gallery">{copy.allArtwork}<ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="studio-notes" aria-labelledby="studio-notes-title">
          <div className="studio-section-heading">
            <div>
              <span className="studio-section-number">03 / {copy.notes}</span>
              <h2 id="studio-notes-title">{copy.notesTitle}</h2>
            </div>
            <p>{copy.notesDescription}</p>
          </div>

          <div className="studio-notes__list">
            {latestNotes.map((entry) => (
              <Link
                key={entry.slug}
                to="/logbook/$slug"
                params={{ slug: entry.slug }}
                className="studio-note-row"
              >
                <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
                <span className="studio-note-row__category">{entry.categoryLabel}</span>
                <span className="studio-note-row__title">{entry.displayTitle}</span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </div>
          <div className="studio-notes__all">
            <Link to="/logbook">{copy.allNotes}<ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="studio-index" aria-labelledby="studio-index-title">
          <div className="studio-section-heading">
            <div>
              <span className="studio-section-number">04 / {copy.projects}</span>
              <h2 id="studio-index-title">{copy.projectsTitle}</h2>
            </div>
            <p>{copy.projectsDescription}</p>
          </div>

          <div className="studio-index__rows">
            {[...projectRows, artRow].map((item) => (
              <article className="studio-index-row" key={item.key}>
                <div className="studio-index-row__meta">
                  <span className="studio-index-row__number">{item.number}</span>
                  <span className="studio-index-row__type">{item.type}</span>
                </div>
                <div className="studio-index-row__detail">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noreferrer noopener" aria-label={copy.open + " " + item.title}>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                ) : (
                  <Link to="/gallery" aria-label={copy.open + " " + item.title}>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
