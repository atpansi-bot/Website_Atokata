import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Compass, Layers3, Sparkles } from "lucide-react";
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
      title: "Atokata — Independent Creative Practice",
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
  const { lang, t } = useI18n();
  const isId = lang === "id";
  const leadArtwork = localizeGalleryArtwork(galleryArtworks[0], lang);
  const showcaseArtworks = galleryArtworks.slice(1, 3).map((art) => localizeGalleryArtwork(art, lang));
  const latestNotes = filterLogbookEntries({ includeArchived: false })
    .slice(0, 3)
    .map((entry) => localizeLogbookEntry(entry, lang));
  const localizedProjects = projects.map((project) => localizeProject(project, lang));

  const copy = isId
    ? {
        kicker: "RUANG KERJA KREATIF INDEPENDEN",
        titleFirst: "Membangun",
        titleSecond: "hal yang berarti.",
        description:
          "Tempat eksperimen digital, proyek yang terus dirawat, dan karya visual. Dibuat dengan rasa ingin tahu, dikerjakan dengan sengaja, dan dibagikan apa adanya.",
        explore: "Jelajahi ruang",
        artwork: "Lihat karya",
        featured: "KARYA PILIHAN",
        featuredTitle: "Garis, bentuk, dan cerita.",
        featuredDesc: "Arsip visual dari akun gambar khusus @atart_tm. Setiap karya tetap tertaut ke unggahan aslinya.",
        spaces: "RUANG YANG SEDANG DIBANGUN",
        spacesTitle: "Satu tempat, banyak kemungkinan.",
        spacesDesc: "Masuk langsung ke bagian yang ingin kamu jelajahi.",
        notes: "CATATAN TERBARU",
        notesTitle: "Proses di balik layar.",
        notesDesc: "Catatan singkat tentang sistem, eksperimen, dan perjalanan.",
        contact: "ADA YANG BISA DIBANTU?",
        contactTitle: "Mulai dari satu pertanyaan.",
        contactDesc: "Panduan, jawaban, dan jalur kontak tersedia di pusat bantuan.",
        openHelp: "Buka pusat bantuan",
        about: "Tentang ruang ini",
        aboutDesc: "Kode untuk membuat sesuatu bekerja. Gambar untuk menangkap sesuatu yang terasa. Catatan untuk mengingat bagaimana semuanya berjalan.",
      }
    : {
        kicker: "INDEPENDENT CREATIVE PRACTICE",
        titleFirst: "Build things.",
        titleSecond: "Make them matter.",
        description:
          "A home for digital experiments, carefully maintained projects, and visual work. Made with curiosity, built with intention, and shared without the noise.",
        explore: "Explore the spaces",
        artwork: "View the artwork",
        featured: "FEATURED WORK",
        featuredTitle: "Lines, forms, and stories.",
        featuredDesc: "A visual archive from the dedicated art account @atart_tm. Every piece stays connected to its original post.",
        spaces: "SPACES IN PROGRESS",
        spacesTitle: "One home. Different directions.",
        spacesDesc: "Go straight to the part of the studio you came to explore.",
        notes: "LATEST FIELD NOTES",
        notesTitle: "A little behind the work.",
        notesDesc: "Notes on systems, experiments, and the road in between.",
        contact: "NEED A HAND?",
        contactTitle: "Every good project starts with a question.",
        contactDesc: "Guides, answers, and a direct route to support live in the Help Center.",
        openHelp: "Visit Help Center",
        about: "A note on this space",
        aboutDesc: "Code to make things work. Drawings to capture a feeling. Notes to remember how it all came together.",
      };

  const spaceCards = [
    ...localizedProjects.slice(0, 2).map((project, index) => ({
      key: project.slug,
      number: index === 0 ? "01" : "02",
      eyebrow: index === 0 ? (isId ? "KATALOG & PANDUAN" : "CATALOG & GUIDES") : (isId ? "ALAT KOMUNITAS" : "COMMUNITY TOOLS"),
      title: project.name,
      description: project.displayDescription,
      href: project.subdomain,
      external: true,
      label: isId ? "Kunjungi proyek" : "Visit project",
      icon: index === 0 ? Compass : Layers3,
    })),
    {
      key: "atart",
      number: "03",
      eyebrow: isId ? "ARSIP VISUAL" : "VISUAL ARCHIVE",
      title: "ATART",
      description: isId ? "Gambar dan eksperimen visual dari akun khusus @atart_tm." : "Drawings and visual experiments from the dedicated @atart_tm account.",
      href: "/gallery",
      external: false,
      label: isId ? "Buka galeri" : "Open gallery",
      icon: Sparkles,
    },
  ];

  return (
    <SiteShell>
      <div className="home-v3">
        <div className="home-overline">
          <span><i aria-hidden="true" /> {copy.kicker}</span>
          <a href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">@ATART_TM <ArrowUpRight aria-hidden="true" /></a>
        </div>

        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero__copy">
            <p className="home-eyebrow"><span>ATOKATA</span><span>—</span><span>EST. 2026</span></p>
            <h1 id="home-title">{copy.titleFirst}<br /><em>{copy.titleSecond}</em></h1>
            <p className="home-hero__description">{copy.description}</p>
            <div className="home-actions">
              <a className="home-button home-button--primary" href="#spaces">{copy.explore}<ArrowRight aria-hidden="true" /></a>
              <a className="home-button home-button--secondary" href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">{copy.artwork}<ArrowUpRight aria-hidden="true" /></a>
            </div>
            <div className="home-hero__facts">
              <div><strong>01</strong><span>{isId ? "PROYEK & SISTEM" : "PROJECTS & SYSTEMS"}</span></div>
              <div><strong>02</strong><span>{isId ? "KARYA VISUAL" : "VISUAL WORK"}</span></div>
              <div><strong>03</strong><span>{isId ? "CATATAN LAPANGAN" : "FIELD NOTES"}</span></div>
            </div>
          </div>

          <div className="home-hero__art">
            <div className="home-hero__art-top"><span>{isId ? "ARSIP / KARYA PILIHAN" : "ARCHIVE / SELECTED WORK"}</span><span>{leadArtwork.figureCode}</span></div>
            <div className="home-hero__art-frame">
              <ArtworkFrame artwork={leadArtwork} priority />
              <span className="home-art-stamp" aria-hidden="true">AT<br />ART</span>
            </div>
            <div className="home-hero__art-caption">
              <div><span>{leadArtwork.displayDate}</span><strong>{leadArtwork.displayTitle}</strong></div>
              <a href={leadArtwork.sourceUrl} target="_blank" rel="noreferrer noopener" aria-label={isId ? "Buka karya asli di Instagram" : "Open original artwork on Instagram"}><ArrowUpRight aria-hidden="true" /></a>
            </div>
          </div>
          <span className="home-hero__side-note" aria-hidden="true">CREATE / EXPLORE / REPEAT</span>
        </section>

        <div className="home-ticker" aria-hidden="true">
          <div className="home-ticker__track">
            {Array.from({ length: 2 }, (_, index) => (
              <span key={index}>THINK&nbsp; <b>✳</b>&nbsp; BUILD&nbsp; <b>✳</b>&nbsp; DRAW&nbsp; <b>✳</b>&nbsp; PLAY&nbsp; <b>✳</b>&nbsp; REPEAT&nbsp; <b>✳</b>&nbsp;</span>
            ))}
          </div>
        </div>

        <section className="home-about" aria-labelledby="home-about-title">
          <div className="home-section-index"><span>01 / THE IDEA</span><span>ATOKATA STUDIO</span></div>
          <div className="home-about__body">
            <h2 id="home-about-title">{copy.about}</h2>
            <p>{copy.aboutDesc}</p>
          </div>
        </section>

        <section className="home-spaces" id="spaces" aria-labelledby="home-spaces-title">
          <div className="home-section-heading">
            <div><span className="home-section-label">{copy.spaces}</span><h2 id="home-spaces-title">{copy.spacesTitle}</h2><p>{copy.spacesDesc}</p></div>
            <span className="home-section-count">03 <i>SPACES</i></span>
          </div>
          <div className="home-space-grid">
            {spaceCards.map((space) => {
              const Icon = space.icon;
              const content = (
                <>
                  <div className="home-space-card__top"><span>{space.number} / {space.eyebrow}</span><Icon aria-hidden="true" /></div>
                  <div className="home-space-card__main"><h3>{space.title}</h3><p>{space.description}</p></div>
                  <div className="home-space-card__bottom"><span>{space.label}</span><ArrowUpRight aria-hidden="true" /></div>
                </>
              );
              return space.external ? (
                <a key={space.key} href={space.href} target="_blank" rel="noreferrer noopener" className={"home-space-card home-space-card--" + space.number}>
                  {content}
                </a>
              ) : (
                <Link key={space.key} to={space.href} className={"home-space-card home-space-card--" + space.number}>
                  {content}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="home-featured" aria-labelledby="home-featured-title">
          <div className="home-section-heading">
            <div><span className="home-section-label">{copy.featured}</span><h2 id="home-featured-title">{copy.featuredTitle}</h2><p>{copy.featuredDesc}</p></div>
            <a className="home-text-link" href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">@ATART_TM <ArrowUpRight aria-hidden="true" /></a>
          </div>
          <div className="home-art-grid">
            {showcaseArtworks.map((art, index) => (
              <article key={art.id} className={"home-art-card home-art-card--" + (index + 1)}>
                <div className="home-art-card__frame"><ArtworkFrame artwork={art} /></div>
                <div className="home-art-card__caption"><div><span>{art.figureCode} · {art.displayDate}</span><h3>{art.displayTitle}</h3></div><a href={art.sourceUrl} target="_blank" rel="noreferrer noopener" aria-label={art.displayTitle + " — Instagram"}><ArrowUpRight aria-hidden="true" /></a></div>
              </article>
            ))}
          </div>
          <a className="home-gallery-link" href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener"><span>{isId ? "JELAJAHI SELURUH ARSIP DI INSTAGRAM" : "EXPLORE THE FULL ARCHIVE ON INSTAGRAM"}</span><ArrowUpRight aria-hidden="true" /></a>
        </section>

        <section className="home-notes" aria-labelledby="home-notes-title">
          <div className="home-section-heading">
            <div><span className="home-section-label">{copy.notes}</span><h2 id="home-notes-title">{copy.notesTitle}</h2><p>{copy.notesDesc}</p></div>
            <Link className="home-text-link" to="/logbook">{isId ? "SEMUA CATATAN" : "ALL NOTES"} <ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <div className="home-note-list">
            {latestNotes.map((entry, index) => (
              <Link key={entry.slug} to="/logbook/$slug" params={{ slug: entry.slug }} className="home-note-row">
                <span className="home-note-row__number">{index === 0 ? "01" : index === 1 ? "02" : "03"}</span>
                <div className="home-note-row__body"><span>{entry.categoryLabel} · {formatDate(entry.date, lang)}</span><h3>{entry.displayTitle}</h3><p>{entry.displaySummary}</p></div>
                <ArrowUpRight className="home-note-row__arrow" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <section className="home-contact" aria-labelledby="home-contact-title">
          <div><span className="home-section-label">{copy.contact}</span><h2 id="home-contact-title">{copy.contactTitle}</h2><p>{copy.contactDesc}</p></div>
          <Link to="/help" className="home-button home-button--light">{copy.openHelp}<ArrowUpRight aria-hidden="true" /></Link>
          <span className="home-contact__decoration" aria-hidden="true">?</span>
        </section>
      </div>
    </SiteShell>
  );
}
