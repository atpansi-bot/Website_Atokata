import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { getLogbookEntry, localizeLogbookEntry, logbookEntries } from "@/data/logbook";
import { getProject } from "@/data/projects";
import { getGalleryArtwork, localizeGalleryArtwork } from "@/data/gallery";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const Route = createFileRoute("/logbook/$slug")({
  loader: ({ params }) => {
    const entry = getLogbookEntry(params.slug);
    if (!entry) throw notFound();
    const index = logbookEntries.findIndex((item) => item.slug === entry.slug);
    const prevEntry = index > 0 ? logbookEntries[index - 1] : null;
    const nextEntry = index >= 0 && index < logbookEntries.length - 1 ? logbookEntries[index + 1] : null;
    return { entry, prevEntry, nextEntry };
  },
  head: ({ loaderData }) => {
    const entry = loaderData?.entry;
    if (!entry) {
      return pageHead({
        title: "Logbook",
        description: "Field notes, solo ride observations, and coding logs.",
        path: "/logbook",
      });
    }
    return pageHead({
      title: `${entry.titleEn} · Logbook`,
      description: entry.summaryEn,
      path: `/logbook/${entry.slug}`,
      type: "article",
    });
  },
  component: LogbookEntryPage,
});

function LogbookEntryPage() {
  const { entry: rawEntry, prevEntry: rawPrev, nextEntry: rawNext } = Route.useLoaderData();
  const { lang, t } = useI18n();

  const entry = localizeLogbookEntry(rawEntry, lang);
  const prevEntry = rawPrev ? localizeLogbookEntry(rawPrev, lang) : null;
  const nextEntry = rawNext ? localizeLogbookEntry(rawNext, lang) : null;

  const relatedProject = entry.relatedProjectSlug ? getProject(entry.relatedProjectSlug) : undefined;
  const rawArtwork = entry.relatedGalleryId ? getGalleryArtwork(entry.relatedGalleryId) : undefined;
  const relatedArtwork = rawArtwork ? localizeGalleryArtwork(rawArtwork, lang) : undefined;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.home, to: "/" },
          { label: t.nav.logbook, to: "/logbook" },
          { label: entry.code },
        ]}
      />

      <PageHeader
        eyebrow={`${entry.code} · ${entry.categoryLabel} · ${formatDate(entry.date, lang)} · ${entry.readMinutes} ${t.logbook.readDuration}${
          entry.archived ? ` · ${t.common.archived}` : ""
        }`}
        title={entry.displayTitle}
        description={entry.displaySummary}
      />

      {/* Focused Reading Column */}
      <article className="max-w-prose space-y-6">
        <div className="space-y-4 text-sm leading-relaxed text-foreground/90 md:text-base md:leading-relaxed">
          {entry.displayBody.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {/* Key Takeaways */}
        <section className="border-t border-border pt-6" aria-labelledby="takeaways-heading">
          <h2 id="takeaways-heading" className="font-mono text-xs font-medium text-muted-foreground">
            {t.logbook.takeawaysTitle}
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
            {entry.displayTakeaways.map((point, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="font-mono text-xs text-primary tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Contextual Doorway to Related Work */}
        {(relatedProject || relatedArtwork) ? (
          <section className="border-t border-border pt-6">
            <p className="font-mono text-xs text-muted-foreground">{t.logbook.relatedTitle}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {relatedProject ? (
                <Link
                  to="/projects/$slug"
                  params={{ slug: relatedProject.slug }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <span>
                    {t.logbook.relatedProjectPrefix}: {relatedProject.name}
                  </span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
              {relatedArtwork ? (
                <Link
                  to="/gallery"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <span>
                    {t.logbook.relatedGalleryPrefix}: {relatedArtwork.displayTitle}
                  </span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* Sequential Prev/Next Reading Flow */}
        <nav
          aria-label={t.logbook.title}
          className="mt-10 grid gap-4 border-t border-border pt-6 sm:grid-cols-2"
        >
          {prevEntry ? (
            <Link
              to="/logbook/$slug"
              params={{ slug: prevEntry.slug }}
              className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                <ArrowLeft className="size-3" aria-hidden="true" />
                {t.logbook.newerEntry}
              </span>
              <p className="mt-1.5 text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                {prevEntry.displayTitle}
              </p>
            </Link>
          ) : (
            <Link
              to="/logbook"
              className="inline-flex min-h-11 items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              {t.logbook.backToAll}
            </Link>
          )}

          {nextEntry ? (
            <Link
              to="/logbook/$slug"
              params={{ slug: nextEntry.slug }}
              className="group rounded-xl border border-border bg-card p-4 text-right transition-colors hover:border-primary/50"
            >
              <span className="inline-flex items-center justify-end gap-1.5 font-mono text-[11px] text-muted-foreground">
                {t.logbook.olderEntry}
                <ArrowRight className="size-3" aria-hidden="true" />
              </span>
              <p className="mt-1.5 text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                {nextEntry.displayTitle}
              </p>
            </Link>
          ) : null}
        </nav>
      </article>
    </>
  );
}
