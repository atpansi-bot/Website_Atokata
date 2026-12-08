import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { ArtworkFrame } from "@/components/gallery/artwork-frame";
import { Badge } from "@/components/ui/badge";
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
    if (site === "walkthruism") {
      throw redirect({ to: "/walkthruism" });
    }
    if (site === "help") {
      throw redirect({ to: "/help" });
    }
    if (site === "botforge") {
      throw redirect({ to: "/botforge" });
    }
    return { site: "main" as const };
  },
  head: () => ({
    ...pageHead({
      title: "Atokata",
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
  const leadArtwork = localizeGalleryArtwork(galleryArtworks[0], lang);
  const showcaseArtworks = galleryArtworks
    .filter((a) => !a.archived)
    .slice(1, 3)
    .map((a) => localizeGalleryArtwork(a, lang));
  const latestNotes = filterLogbookEntries({ includeArchived: false })
    .slice(0, 3)
    .map((e) => localizeLogbookEntry(e, lang));
  const localizedProjects = projects.map((p) => localizeProject(p, lang));

  const guidedEntries = [
    {
      index: "01",
      title: t.home.entryToolsTitle,
      desc: t.home.entryToolsDesc,
      to: "/projects" as const,
      cta: t.home.openBreakdown,
    },
    {
      index: "02",
      title: t.home.entryVisualTitle,
      desc: t.home.entryVisualDesc,
      to: "/gallery" as const,
      cta: t.home.openGallery,
    },
    {
      index: "03",
      title: t.home.entryNotesTitle,
      desc: t.home.entryNotesDesc,
      to: "/logbook" as const,
      cta: t.home.openLogbook,
    },
  ];

  return (
    <SiteShell>
      {/* 01. 15-Second Identity Strip & Editorial Hero Split */}
      <section className="border-b border-border pb-12">
        <p className="mb-6 border-b border-border/70 pb-3 font-mono text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">{t.home.introBadge}</span>
          <span aria-hidden="true"> · </span>
          <span>{t.home.identityStrip}</span>
        </p>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
          <div className="flex flex-col justify-between py-1">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl text-balance">
                {t.home.introTitle}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
                {t.home.introBio}
              </p>
            </div>

            <div className="mt-8 space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/projects"
                  className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  {t.home.exploreProjects}
                </Link>
                <Link
                  to="/gallery"
                  className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-5 text-xs font-medium text-foreground transition-colors hover:border-foreground/35 hover:bg-secondary/60 whitespace-nowrap shrink-0"
                >
                  {t.home.openGallery}
                </Link>
                <Link
                  to="/lab"
                  className="inline-flex min-h-11 items-center px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-primary whitespace-nowrap shrink-0"
                >
                  {t.home.openLab} →
                </Link>
              </div>

              <div className="border-t border-border/80 pt-4">
                <p className="text-xs italic text-muted-foreground">{t.home.quote}</p>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Frame */}
          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-4">
            <Link to="/gallery" className="group block">
              <ArtworkFrame artwork={leadArtwork} priority />
            </Link>
            <div className="mt-3.5 border-t border-border/70 pt-3">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {leadArtwork.figureCode} · {leadArtwork.displayMedium} · {leadArtwork.year}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">{leadArtwork.displayTitle}</p>
                </div>
                <Link
                  to="/gallery"
                  className="font-mono text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
                >
                  {t.nav.gallery} ↗
                </Link>
              </div>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {leadArtwork.displayContextNote.why}
              </p>
            </div>
          </div>
        </div>

        {/* Guided Quick-Entry Strip for First-Time Visitors */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {guidedEntries.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/45"
            >
              <div>
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {item.index}. {item.title}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-primary group-hover:underline">
                <span>{item.cta}</span>
                <ArrowRight className="size-3" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 02. Main Showcase: Featured Visual Gallery & Active Core Projects */}
      <section className="mt-14 border-b border-border pb-14" aria-labelledby="dual-showcase-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-muted-foreground">{t.home.showcaseEyebrow}</p>
            <h2 id="dual-showcase-heading" className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">
              {t.home.showcaseTitle}
            </h2>
          </div>
          <div className="flex items-center gap-5 font-mono text-xs">
            <Link to="/gallery" className="text-primary hover:underline whitespace-nowrap shrink-0">
              {t.home.openGallery} ↗
            </Link>
            <Link to="/projects" className="text-muted-foreground hover:text-foreground whitespace-nowrap shrink-0">
              {t.home.openBreakdown} ↗
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-start">
          {/* Left Pane: Featured Gallery */}
          <div className="space-y-5">
            <div className="border-b border-border/70 pb-3">
              <h3 className="text-base font-bold text-foreground">{t.home.galleryPanelTitle}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{t.home.galleryPanelDesc}</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {showcaseArtworks.map((art) => (
                <article key={art.id} className="group flex flex-col">
                  <Link to="/gallery" className="block">
                    <ArtworkFrame artwork={art} />
                  </Link>
                  <div className="mt-3">
                    <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {art.figureCode} · {art.displayMedium} · {art.year}
                    </p>
                    <h4 className="mt-0.5 text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                      <Link to="/gallery">{art.displayTitle}</Link>
                    </h4>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {art.displayContextNote.why}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right Pane: Active Core Projects */}
          <div className="space-y-5">
            <div className="border-b border-border/70 pb-3">
              <h3 className="text-base font-bold text-foreground">{t.home.breakdownPanelTitle}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{t.home.breakdownPanelDesc}</p>
            </div>

            <div className="divide-y divide-border/80 rounded-xl border border-border bg-card">
              {localizedProjects.map((project) => (
                <Link
                  key={project.slug}
                  to="/projects/$slug"
                  params={{ slug: project.slug }}
                  className="group block p-5 transition-colors hover:bg-secondary/40"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                      {project.name}
                    </h4>
                    <Badge tone="ok">{project.statusText}</Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-foreground/85">
                    {project.displayDescription}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {project.displayContextNote.why}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                    <span>{project.technology.slice(0, 3).join(" / ")}</span>
                    <span className="text-primary group-hover:underline whitespace-nowrap shrink-0">
                      {t.home.technicalNotesLink} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Quiet Doorway Separating Showcase from Lab Sandbox */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-secondary/25 px-5 py-3.5 text-xs">
          <p className="text-muted-foreground">{t.home.labDoorwayPrompt}</p>
          <Link
            to="/lab"
            className="inline-flex items-center gap-1.5 font-mono font-medium text-primary hover:underline whitespace-nowrap shrink-0"
          >
            <span>{t.home.openLab}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 03. Recent Logbook Entries */}
      <section className="mt-14" aria-labelledby="logbook-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-muted-foreground">{t.home.logbookEyebrow}</p>
            <h2 id="logbook-heading" className="mt-1 text-2xl font-bold tracking-tight text-foreground">
              {t.home.logbookTitle}
            </h2>
          </div>
          <Link to="/logbook" className="font-mono text-xs text-primary hover:underline whitespace-nowrap shrink-0">
            {t.home.openLogbook} ↗
          </Link>
        </div>

        <ol className="mt-6 divide-y divide-border rounded-xl border border-border bg-card">
          {latestNotes.map((entry) => (
            <li key={entry.slug}>
              <Link
                to="/logbook/$slug"
                params={{ slug: entry.slug }}
                className="group flex flex-col justify-between gap-3 p-5 transition-colors hover:bg-secondary/40 md:flex-row md:items-center"
              >
                <div className="min-w-0 max-w-2xl">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
                    <span className="font-medium text-foreground">{entry.code}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-primary">{entry.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(entry.date, lang)}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-foreground group-hover:text-primary transition-colors md:text-base">
                    {entry.displayTitle}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {entry.displaySummary}
                  </p>
                </div>
                <span className="font-mono text-xs text-muted-foreground group-hover:text-primary shrink-0">
                  {t.common.readMore} →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </SiteShell>
  );
}
