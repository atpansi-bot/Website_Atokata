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
import "@/styles/creative-studio.css";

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
        masthead: "SITUS PERSONAL / ARSIP KARYA",
        heading: ["Alat web kecil,", "catatan game,", "dan gambar."],
        introduction: profile.statementId,
        work: "Lihat proyek",
        art: "Buka arsip ATART",
        index: "INDEKS",
        indexTitle: "Yang sedang dikerjakan",
        indexDescription: "Proyek, gambar, dan catatan yang dirawat di sini.",
        archive: "ARSIP VISUAL",
        archiveTitle: "Dari buku gambar",
        archiveDescription: "Karya dari akun khusus @atart_tm. Tanggal dan tautan mengarah ke unggahan asli.",
        notes: "CATATAN",
        notesTitle: "Tulisan terbaru",
        notesDescription: "Catatan teknis, perjalanan, dan hal-hal yang sedang dipelajari.",
        about: "TENTANG ATOKATA",
        aboutTitle: "Ruang kerja yang terus berjalan.",
        aboutDescription: profile.identityId,
        aboutLink: "Profil lengkap",
        help: "Pusat bantuan",
        open: "Buka",
      }
    : {
        masthead: "PERSONAL SITE / WORKING ARCHIVE",
        heading: ["Small web tools,", "game notes,", "& drawings."],
        introduction: profile.statement,
        work: "Selected projects",
        art: "Open the ATART archive",
        index: "INDEX",
        indexTitle: "Work in progress",
        indexDescription: "Projects, visual work, and notes kept in one place.",
        archive: "VISUAL ARCHIVE",
        archiveTitle: "From the sketchbook",
        archiveDescription: "Work from the dedicated @atart_tm account. Dates and links point back to the original posts.",
        notes: "FIELD NOTES",
        notesTitle: "Recent writing",
        notesDescription: "Technical notes, journeys, and things currently being learned.",
        about: "ABOUT ATOKATA",
        aboutTitle: "An ongoing personal practice.",
        aboutDescription: profile.identity,
        aboutLink: "Read the profile",
        help: "Help center",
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
          <span>{copy.masthead}</span>
          <a href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">
            @ATART_TM <ArrowUpRight aria-hidden="true" />
          </a>
        </div>

        <section className="studio-intro" aria-labelledby="studio-title">
          <div className="studio-intro__copy">
            <p className="studio-eyebrow">ATOKATA <span>—</span> {isId ? "ARSIP PERSONAL" : "PERSONAL ARCHIVE"}</p>
            <h1 id="studio-title">
              {copy.heading[0]}<br />
              {copy.heading[1]}<br />
              <em>{copy.heading[2]}</em>
            </h1>
            <p className="studio-intro__description">{copy.introduction}</p>
            <div className="studio-intro__links">
              <a href="#work-index">{copy.work}<ArrowUpRight aria-hidden="true" /></a>
              <a href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">{copy.art}<ArrowUpRight aria-hidden="true" /></a>
            </div>
            <p className="studio-intro__note">
              <span>01—03</span>
              {isId ? "PROYEK · VISUAL · CATATAN" : "PROJECTS · VISUALS · NOTES"}
            </p>
          </div>

          <figure className="studio-cover">
            <div className="studio-cover__media">
              <ArtworkFrame artwork={leadArtwork} priority className="studio-artwork-frame" />
            </div>
            <figcaption>
              <span>{leadArtwork.figureCode} / {leadArtwork.displayDate}</span>
              <a href={leadArtwork.sourceUrl} target="_blank" rel="noreferrer noopener">
                {leadArtwork.displayTitle}<ArrowUpRight aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        </section>

        <section className="studio-index" id="work-index" aria-labelledby="studio-index-title">
          <div className="studio-section-heading">
            <div>
              <span className="studio-section-number">01 / {copy.index}</span>
              <h2 id="studio-index-title">{copy.indexTitle}</h2>
            </div>
            <p>{copy.indexDescription}</p>
          </div>

          <div className="studio-index__rows">
            {[...projectRows, artRow].map((item) => (
              <div className="studio-index-row" key={item.key}>
                <span className="studio-index-row__number">{item.number}</span>
                <span className="studio-index-row__type">{item.type}</span>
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
              </div>
            ))}
          </div>
        </section>

        <section className="studio-archive" aria-labelledby="studio-archive-title">
          <div className="studio-section-heading">
            <div>
              <span className="studio-section-number">02 / {copy.archive}</span>
              <h2 id="studio-archive-title">{copy.archiveTitle}</h2>
            </div>
            <div className="studio-archive__intro">
              <p>{copy.archiveDescription}</p>
              <a href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">
                @ATART_TM <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="studio-archive__grid">
            {selectedArtworks.map((artwork) => (
              <figure className="studio-archive-piece" key={artwork.id}>
                <div className="studio-archive-piece__media">
                  <ArtworkFrame artwork={artwork} className="studio-artwork-frame" />
                </div>
                <figcaption>
                  <span>{artwork.figureCode} / {artwork.displayDate}</span>
                  <a href={artwork.sourceUrl} target="_blank" rel="noreferrer noopener">
                    {artwork.displayTitle}<ArrowUpRight aria-hidden="true" />
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="studio-archive__all">
            <Link to="/gallery">{isId ? "Lihat seluruh arsip gambar" : "View the complete artwork archive"}<ArrowUpRight aria-hidden="true" /></Link>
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
            <Link to="/logbook">{isId ? "Semua catatan" : "All field notes"}<ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="studio-colophon" aria-labelledby="studio-colophon-title">
          <div>
            <span className="studio-section-number">04 / {copy.about}</span>
            <h2 id="studio-colophon-title">{copy.aboutTitle}</h2>
          </div>
          <div className="studio-colophon__text">
            <p>{copy.aboutDescription}</p>
            <div>
              <Link to="/profile">{copy.aboutLink}<ArrowUpRight aria-hidden="true" /></Link>
              <a href="https://help.atokata.my.id">{copy.help}<ArrowUpRight aria-hidden="true" /></a>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
