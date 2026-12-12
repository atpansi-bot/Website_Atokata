import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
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
  const art = galleryArtworks.slice(0, 3).map((entry) => localizeGalleryArtwork(entry, lang));
  const notes = filterLogbookEntries({ includeArchived: false }).slice(0, 3).map((entry) => localizeLogbookEntry(entry, lang));
  const localizedProjects = projects.map((project) => localizeProject(project, lang));
  const walkthruism = localizedProjects.find((project) => project.slug === "walkthruism")!;
  const botforge = localizedProjects.find((project) => project.slug === "botforge")!;

  const copy = isId ? {
    tagline: "Alat web kecil, catatan game, dan gambar.",
    walkTitle: "Temukan game-nya.",
    walkEmphasis: "Pahami detailnya.",
    walkDescription: "Katalog game dan panduan terstruktur yang mudah dicari, dibaca, dan diverifikasi.",
    botTitle: "Atur pesan.",
    botEmphasis: "Tentukan aksesnya.",
    botDescription: "Ruang kerja untuk menyusun pesan Discord, menghitung izin, dan merawat utilitas komunitas.",
    indexed: "game terindeks", browse: "Jelajahi katalog", guides: "Baca panduan",
    permission: "Kalkulator izin", permissionSub: "Hitung permission Discord",
    embed: "Penyusun embed", embedSub: "Rancang pesan yang terstruktur",
    workspace: "Buka workspace", how: "Lihat cara kerja",
    aboutKicker: "ARSIP PERSONAL", aboutLead: "Praktik personal yang terus berjalan.",
    profile: "BACA PROFIL", galleryKicker: "ARSIP VISUAL", galleryDescription: "Dari buku gambar: karya dari akun khusus @atart_tm.",
    drawing: "ARSIP GAMBAR", sketchbook: "Dari buku gambar", original: "LIHAT KARYA ASLI",
    logbookKicker: "CATATAN LAPANGAN", logbookIntro: "Catatan teknis, perjalanan, dan hal-hal yang sedang dipelajari.",
    logbookSub: "Tulisan terbaru dari logbook Atokata. Kode, perjalanan solo, dan studi visual.",
    allNotes: "SEMUA CATATAN", projectsKicker: "DALAM PENGERJAAN", allProjects: "SEMUA PROYEK",
    walkShort: "Katalog game dan arsip panduan yang terstruktur.",
    botShort: "Bot yang praktis dan dapat diandalkan untuk kebutuhan komunitas.",
    artShort: "Arsip unggahan dari akun gambar @atart_tm.",
    fieldNotes: "CATATAN LAPANGAN",
  } : {
    tagline: "Small web tools, game notes, & drawings.",
    walkTitle: "Find the game.",
    walkEmphasis: "Know the details.",
    walkDescription: "A structured game catalog and guide archive, built for quick lookup, reading, and verification.",
    botTitle: "Shape the message.",
    botEmphasis: "Set the access.",
    botDescription: "A workspace for composing Discord messages, calculating permissions, and maintaining community utilities.",
    indexed: "indexed games", browse: "Browse the catalog", guides: "Read the guides",
    permission: "Permission calculator", permissionSub: "Calculate Discord permissions",
    embed: "Embed composer", embedSub: "Design structured messages",
    workspace: "Open workspace", how: "How it works",
    aboutKicker: "PERSONAL ARCHIVE", aboutLead: "An ongoing personal practice.",
    profile: "READ THE PROFILE", galleryKicker: "VISUAL ARCHIVE",
    galleryDescription: "From the sketchbook: work from the dedicated @atart_tm account.",
    drawing: "DRAWING ARCHIVE", sketchbook: "From the sketchbook", original: "VIEW ORIGINAL",
    logbookKicker: "FIELD NOTES", logbookIntro: "Technical notes, journeys, and things currently being learned.",
    logbookSub: "Recent writing from the Atokata logbook. Code, solo trips, and visual studies.",
    allNotes: "ALL FIELD NOTES", projectsKicker: "WORK IN PROGRESS", allProjects: "ALL PROJECTS",
    walkShort: "A structured game catalog and guide archive.",
    botShort: "Dependable bots for everyday community tasks.",
    artShort: "A post archive from the @atart_tm account.",
    fieldNotes: "FIELD NOTES",
  };

  return (
    <SiteShell variant="main">
      <div className="template-page template-main">
        <section className="template-art-hero" aria-label="Artwork by ATART">
          <img src="/images/atart-header-collage.webp" alt="Four illustrations from the @atart_tm drawing archive" width="1024" height="228" fetchPriority="high" />
        </section>
        <div className="template-tagline"><p>{copy.tagline}</p></div>

        <section className="template-showcases" aria-label={isId ? "Proyek utama" : "Featured projects"}>
          <article className="template-showcase template-showcase--walk">
            <div className="template-showcase__copy">
              <span className="template-overline">{isId ? "KATALOG GAME / ARSIP PANDUAN" : "GAME CATALOG / GUIDE ARCHIVE"}</span>
              <h1>{copy.walkTitle}<br /><em>{copy.walkEmphasis}</em></h1>
              <p>{copy.walkDescription}</p>
              <div className="template-showcase__actions">
                <a className="template-button template-button--light" href={walkthruism.subdomain}>{copy.browse}<ArrowUpRight aria-hidden="true" /></a>
                <a className="template-text-link" href={walkthruism.subdomain + "/guides"}>{copy.guides}<ArrowUpRight aria-hidden="true" /></a>
              </div>
            </div>
            <div className="template-walk-stats">
              <div className="template-walk-stats__head"><span>CATALOG SNAPSHOT</span><span>01 / 02</span></div>
              <div className="template-walk-stats__count"><strong>65</strong><span>{copy.indexed}</span></div>
              <div className="template-walk-stats__grid">
                <div><strong>36</strong><span>{isId ? "genre" : "genres"}</span></div>
                <div><strong>10</strong><span>{isId ? "platform" : "platforms"}</span></div>
                <div><strong>11</strong><span>{isId ? "panduan" : "guides"}</span></div>
              </div>
              <a href={walkthruism.subdomain + "/games"}>{isId ? "Buka indeks game" : "Open the game index"}<ArrowUpRight aria-hidden="true" /></a>
            </div>
          </article>

          <article className="template-showcase template-showcase--bot">
            <div className="template-showcase__copy">
              <span className="template-overline">{isId ? "BOT KOMUNITAS / RUANG KERJA" : "COMMUNITY BOTS / WORKSPACE"}</span>
              <h2>{copy.botTitle}<br /><em>{copy.botEmphasis}</em></h2>
              <p>{copy.botDescription}</p>
              <div className="template-showcase__actions">
                <a className="template-button template-button--light" href={botforge.subdomain}>{copy.workspace}<ArrowUpRight aria-hidden="true" /></a>
                <Link className="template-text-link" to="/botforge">{copy.how}<ArrowUpRight aria-hidden="true" /></Link>
              </div>
            </div>
            <div className="template-bot-window" aria-label="Botforge workspace preview">
              <div className="template-bot-window__head"><span>WORKSPACE PREVIEW</span><span>02 / 02</span></div>
              <div className="template-bot-tool">
                <span className="template-bot-tool__icon">01</span>
                <span><strong>{copy.permission}</strong><small>{copy.permissionSub}</small></span>
                <ArrowUpRight aria-hidden="true" />
              </div>
              <div className="template-bot-tool">
                <span className="template-bot-tool__icon">02</span>
                <span><strong>{copy.embed}</strong><small>{copy.embedSub}</small></span>
                <ArrowUpRight aria-hidden="true" />
              </div>
              <div className="template-bot-window__foot"><span>TOOLS / DISCORD</span><span>OPEN WORKSPACE ↗</span></div>
            </div>
          </article>
        </section>

        <section id="about" className="template-about" aria-labelledby="template-about-title">
          <div className="template-about__watermark" aria-hidden="true">Atokata Archive</div>
          <span className="template-section-kicker">— 01 / {copy.aboutKicker} —</span>
          <h2 id="template-about-title">ABOUT</h2>
          <h3>{copy.aboutLead}</h3>
          <p>{isId ? profile.statementId : profile.statement}</p>
          <Link className="template-button template-button--dark" to="/profile">{copy.profile}<ArrowUpRight aria-hidden="true" /></Link>
        </section>

        <section id="gallery" className="template-section template-gallery" aria-labelledby="template-gallery-title">
          <header className="template-section__header">
            <div>
              <span className="template-section-kicker">02 / {copy.galleryKicker}</span>
              <h2 id="template-gallery-title">GALLERY</h2>
              <p>{copy.galleryDescription}</p>
            </div>
            <a className="template-section__aside-link" href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">@ATART_TM <ArrowUpRight aria-hidden="true" /></a>
          </header>
          <article className="template-gallery-feature">
            <div className="template-gallery-feature__copy">
              <span className="template-gallery-meta">{art[0].figureCode} / {copy.drawing}</span>
              <h3>{copy.sketchbook}</h3>
              <p>ATART · {art[0].displayDate}</p>
              <a className="template-button template-button--dark" href={art[0].sourceUrl} target="_blank" rel="noreferrer noopener">{copy.original}<ArrowUpRight aria-hidden="true" /></a>
            </div>
            <a className="template-art-preview template-art-preview--one" href={art[0].sourceUrl} target="_blank" rel="noreferrer noopener" aria-label={copy.original + " " + art[0].displayTitle}><span>{art[0].figureCode}</span></a>
          </article>
          <div className="template-gallery-rows">
            {art.slice(1, 3).map((entry, index) => (
              <article className="template-gallery-row" key={entry.id}>
                <a className={"template-gallery-thumb template-gallery-thumb--" + (index + 2)} href={entry.sourceUrl} target="_blank" rel="noreferrer noopener" aria-label={copy.original + " " + entry.displayTitle} />
                <div className="template-gallery-row__copy">
                  <span className="template-gallery-meta">{entry.figureCode} / {copy.drawing}</span>
                  <h3>{entry.displayTitle}</h3>
                </div>
                <a className="template-gallery-row__link" href={entry.sourceUrl} target="_blank" rel="noreferrer noopener">{copy.original}<ArrowUpRight aria-hidden="true" /></a>
              </article>
            ))}
          </div>
          <div className="template-section__footer-link"><Link to="/gallery">{isId ? "LIHAT SELURUH ARSIP" : "VIEW THE FULL ARCHIVE"}<ArrowUpRight aria-hidden="true" /></Link></div>
        </section>

        <section id="logbook" className="template-section template-logbook" aria-labelledby="template-logbook-title">
          <header className="template-section__header">
            <div><span className="template-section-kicker">03 / {copy.logbookKicker}</span><h2 id="template-logbook-title">LOGBOOK</h2></div>
          </header>
          <div className="template-field-panel">
            <div className="template-field-brand"><span>Field Notes</span><small>ATOKATA LOGBOOK</small></div>
            <div className="template-field-content">
              <div className="template-field-intro"><strong>{copy.logbookIntro}</strong><p>{copy.logbookSub}</p></div>
              <div className="template-field-list">
                {notes.map((entry) => (
                  <Link key={entry.slug} to="/logbook/$slug" params={{ slug: entry.slug }} className="template-field-row">
                    <span>{entry.displayTitle}</span><small>{formatDate(entry.date, lang)}</small><ArrowUpRight aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <Link className="template-inline-link" to="/logbook">{copy.allNotes}<ArrowUpRight aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section id="projects" className="template-section template-projects" aria-labelledby="template-projects-title">
          <header className="template-section__header template-section__header--projects">
            <div><span className="template-section-kicker">04 / {copy.projectsKicker}</span><h2 id="template-projects-title">PROJECTS</h2></div>
            <Link className="template-outline-link" to="/projects">{copy.allProjects}<ArrowUpRight aria-hidden="true" /></Link>
          </header>
          <div className="template-project-grid">
            <a className="template-project-card" href={walkthruism.subdomain}>
              <div className="template-project-card__brand"><span className="template-project-mark template-project-mark--walk">W</span><strong>Walkthruism</strong></div>
              <div className="template-project-card__copy"><strong>Walkthruism</strong><p>{copy.walkShort}</p><ArrowUpRight aria-hidden="true" /></div>
            </a>
            <a className="template-project-card" href={botforge.subdomain}>
              <div className="template-project-card__brand"><span className="template-project-mark template-project-mark--bot">B</span><strong>Botforge</strong></div>
              <div className="template-project-card__copy"><strong>Botforge</strong><p>{copy.botShort}</p><ArrowUpRight aria-hidden="true" /></div>
            </a>
            <a className="template-project-card" href="https://www.instagram.com/atart_tm/" target="_blank" rel="noreferrer noopener">
              <div className="template-project-card__brand"><span className="template-project-mark template-project-mark--art">A</span><strong>ATART</strong></div>
              <div className="template-project-card__copy"><strong>ATART</strong><p>{copy.artShort}</p><ArrowUpRight aria-hidden="true" /></div>
            </a>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
