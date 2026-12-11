import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Archive, ChevronLeft, ChevronRight, X } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { ArtworkFrame } from "@/components/gallery/artwork-frame";
import { MakerContextBlock } from "@/components/common/maker-context-block";
import {
  filterGalleryArtworks,
  galleryArtworks,
  galleryMedia,
  getGalleryMediumLabel,
  listGalleryYears,
  localizeGalleryArtwork,
  type GalleryMedium,
} from "@/data/gallery";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gallery")({
  head: () =>
    pageHead({
      title: "Visual Gallery",
      description:
        "Architectural line studies, evening sketches, and low-palette pixel work by Atokata.",
      path: "/gallery",
    }),
  component: GalleryPage,
});

type MediumFilter = "Semua" | GalleryMedium;

function GalleryPage() {
  const { lang, t } = useI18n();
  const [selectedMedium, setSelectedMedium] = useState<MediumFilter>("Semua");
  const [selectedYear, setSelectedYear] = useState<string>("Semua");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [activeArtworkId, setActiveArtworkId] = useState<string | null>(null);

  const years = useMemo(() => listGalleryYears(), []);
  const archivedCount = useMemo(
    () => galleryArtworks.filter((item) => item.archived).length,
    [],
  );

  const handleYearChange = (nextYear: string) => {
    setSelectedYear(nextYear);
    if (nextYear !== "Semua") {
      const hasArchivedInYear = galleryArtworks.some(
        (item) => item.year === nextYear && item.archived,
      );
      if (hasArchivedInYear) {
        setIncludeArchived(true);
      }
    }
  };

  const filteredArtworks = useMemo(
    () =>
      filterGalleryArtworks({
        medium: selectedMedium,
        year: selectedYear,
        includeArchived,
      }).map((item) => localizeGalleryArtwork(item, lang)),
    [selectedMedium, selectedYear, includeArchived, lang],
  );

  const activeIndex = useMemo(() => {
    if (!activeArtworkId) return -1;
    return filteredArtworks.findIndex((item) => item.id === activeArtworkId);
  }, [activeArtworkId, filteredArtworks]);

  const activeArtwork =
    activeIndex >= 0 ? filteredArtworks[activeIndex] ?? null : null;

  useEffect(() => {
    if (!activeArtwork) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveArtworkId(null);
      } else if (e.key === "ArrowRight" && filteredArtworks.length > 1) {
        const next = (activeIndex + 1) % filteredArtworks.length;
        setActiveArtworkId(filteredArtworks[next].id);
      } else if (e.key === "ArrowLeft" && filteredArtworks.length > 1) {
        const prev = (activeIndex - 1 + filteredArtworks.length) % filteredArtworks.length;
        setActiveArtworkId(filteredArtworks[prev].id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeArtwork, activeIndex, filteredArtworks]);

  const filterTabs: MediumFilter[] = ["Semua", ...galleryMedia];

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.gallery }]} />
      <PageHeader
        eyebrow={t.gallery.eyebrow}
        title={t.gallery.title}
        description={lang === "id"
          ? "Arsip karya publik dari akun khusus ilustrasi @atart_tm. Setiap karya ditautkan ke postingan Instagram aslinya."
          : "A public artwork archive from the dedicated illustration account @atart_tm. Every piece links back to its original Instagram post."}
      />
      <section className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5">
        <div>
          <p className="font-mono text-[11px] text-muted-foreground">
            {lang === "id" ? "AKUN KHUSUS GAMBAR" : "DEDICATED ART ACCOUNT"}
          </p>
          <h2 className="mt-1 text-lg font-bold text-foreground">@atart_tm</h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            {lang === "id"
              ? "12 unggahan publik yang terindeks, bertanggal September 2020–April 2021. Konten ditampilkan dari Instagram agar karya dan atribusi tetap merujuk ke sumber asli."
              : "12 indexed public posts dated September 2020–April 2021. Content is displayed from Instagram so each artwork and its attribution remain tied to the original source."}
          </p>
        </div>
        <a
          href="https://www.instagram.com/atart_tm/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {lang === "id" ? "Buka Instagram ATART ↗" : "Open ATART on Instagram ↗"}
        </a>
      </section>

      {/* Filter Bar & Archive Controls */}
      <div className="mb-10 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t.gallery.title}>
          {filterTabs.map((tab) => {
            const active = selectedMedium === tab;
            const label = tab === "Semua" ? t.common.all : getGalleryMediumLabel(tab, lang);
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedMedium(tab)}
                className={`inline-flex min-h-11 items-center rounded-lg border px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/35 hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="gallery-year-filter" className="sr-only">
            {t.common.allYears}
          </label>
          <select
            id="gallery-year-filter"
            value={selectedYear}
            onChange={(e) => handleYearChange(e.target.value)}
            className="min-h-11 rounded-lg border border-border bg-card px-3 font-mono text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="Semua">{t.common.allYears}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {t.common.yearPrefix} {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-pressed={includeArchived}
            onClick={() => setIncludeArchived((prev) => !prev)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              includeArchived
                ? "border-primary/60 bg-accent text-accent-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Archive className="size-3.5" aria-hidden="true" />
            <span>
              {t.common.archive} ({archivedCount})
            </span>
          </button>

          <span className="font-mono text-xs text-muted-foreground tabular-nums pl-1">
            {t.gallery.worksCount.replace("{count}", String(filteredArtworks.length))}
          </span>
        </div>
      </div>

      {/* Artwork Grid */}
      {filteredArtworks.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">{t.gallery.emptyState}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedMedium("Semua");
              setSelectedYear("Semua");
              setIncludeArchived(true);
            }}
            className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-secondary"
          >
            {t.common.showAllWithArchive}
          </button>
        </div>
      ) : (
        <div className="grid gap-10 md:grid-cols-2">
          {filteredArtworks.map((artwork) => (
            <article key={artwork.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => setActiveArtworkId(artwork.id)}
                className="block w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`${t.gallery.enlarge}: ${artwork.displayTitle}`}
              >
                <ArtworkFrame artwork={artwork} priority={Boolean(artwork.featured)} />
              </button>

              <div className="mt-4 flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {artwork.figureCode} · {artwork.displayMedium} · {artwork.displaySeries}
                    {artwork.archived ? ` · ${t.common.archived}` : ""}
                  </p>
                  <h2 className="mt-1 text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                    <button
                      type="button"
                      onClick={() => setActiveArtworkId(artwork.id)}
                      className="text-left focus-visible:outline-none"
                    >
                      {artwork.displayTitle}
                    </button>
                  </h2>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums shrink-0">
                  {artwork.year}
                </span>
              </div>

              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {artwork.displayContextNote.why}
              </p>
              <div className="mt-3 rounded-lg bg-secondary/45 px-3 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {lang === "id" ? "Caption asli" : "Original caption"}
                </p>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-foreground/85">
                  {artwork.sourceCaption}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/70 pt-3 font-mono text-[11px] text-muted-foreground tabular-nums">
                <span>{artwork.dimensions}</span>
                <a
                  href={artwork.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  {lang === "id" ? "Postingan asli ↗" : "Original post ↗"}
                </a>
                <button
                  type="button"
                  onClick={() => setActiveArtworkId(artwork.id)}
                  className="font-medium text-primary hover:underline"
                >
                  {t.gallery.enlarge} ↗
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <aside className="mt-16 border-t border-border pt-8">
        <div className="grid gap-4 md:grid-cols-[0.4fr_1fr]">
          <p className="font-mono text-xs text-muted-foreground">
            {lang === "id" ? "SUMBER & ATRIBUSI" : "SOURCE & ATTRIBUTION"}
          </p>
          <div className="space-y-3">
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
              {lang === "id"
                ? "Semua visual pada arsip ini berasal dari postingan publik @atart_tm dan dirender melalui embed resmi Instagram. Beberapa caption menyebut @animeow.ch; mention tersebut dipertahankan agar konteks sumber tidak hilang. Ketersediaan embed mengikuti status dan pengaturan postingan di Instagram."
                : "Every visual in this archive comes from public @atart_tm posts and is rendered through Instagram's official embed. Some captions mention @animeow.ch; those mentions are retained so the original context is not lost. Embed availability follows each post's status and Instagram settings."}
            </p>
            <p className="text-xs text-muted-foreground">
              {lang === "id" ? "Catatan visual eksperimental tetap tersedia di" : "Experimental visual notes are still available in"}{" "}
              <Link to="/lab" className="font-mono font-medium text-primary hover:underline">
                {t.home.openLab} →
              </Link>
            </p>
          </div>
        </div>
      </aside>

      {/* Lightbox Modal */}
      {activeArtwork ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-8"
          onClick={() => setActiveArtworkId(null)}
        >
          <div
            className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {activeArtwork.figureCode} · {activeArtwork.displayMedium} · {activeArtwork.dimensions}
                </p>
                <h2 id="lightbox-title" className="truncate text-base font-bold text-foreground">
                  {activeArtwork.displayTitle}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {filteredArtworks.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const prev = (activeIndex - 1 + filteredArtworks.length) % filteredArtworks.length;
                        setActiveArtworkId(filteredArtworks[prev].id);
                      }}
                      aria-label={t.gallery.prevWork}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-secondary"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (activeIndex + 1) % filteredArtworks.length;
                        setActiveArtworkId(filteredArtworks[next].id);
                      }}
                      aria-label={t.gallery.nextWork}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-secondary"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </>
                ) : null}
                <button
                  type="button"
                  onClick={() => setActiveArtworkId(null)}
                  aria-label={t.gallery.closePreview}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-secondary"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-5 overflow-auto bg-background/95 p-4 md:p-6">
              <div className="flex items-center justify-center">
                <ArtworkFrame artwork={activeArtwork} priority className="w-full max-w-xl" />
              </div>
              <MakerContextBlock note={activeArtwork.displayContextNote} compact />
            </div>

            <div className="flex flex-col gap-2 border-t border-border px-5 py-3.5 md:flex-row md:items-center md:justify-between">
              <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
                {activeArtwork.displayNotes}
              </p>
              <a
                href={activeArtwork.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center font-mono text-xs font-medium text-primary hover:underline"
              >
                {lang === "id" ? "Lihat postingan asli di Instagram ↗" : "View original Instagram post ↗"}
              </a>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums shrink-0">
                {t.gallery.seriesPrefix}: {activeArtwork.displaySeries} · {activeArtwork.year}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </SiteShell>
  );
}
