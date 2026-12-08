import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Archive, ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import {
  filterLogbookEntries,
  getLogbookCategoryLabel,
  listLogbookYears,
  localizeLogbookEntry,
  logbookCategories,
  logbookEntries,
  type LogbookCategory,
} from "@/data/logbook";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const Route = createFileRoute("/logbook/")({
  head: () =>
    pageHead({
      title: "Logbook & Field Notes",
      description:
        "Field notes from solo motorcycle rides, compact code experiments, and quiet visual studies.",
      path: "/logbook",
    }),
  component: LogbookIndexPage,
});

type CategoryFilter = "Semua" | LogbookCategory;

function LogbookIndexPage() {
  const { lang, t } = useI18n();
  const [category, setCategory] = useState<CategoryFilter>("Semua");
  const [year, setYear] = useState<string>("Semua");
  const [includeArchived, setIncludeArchived] = useState(false);

  const years = useMemo(() => listLogbookYears(), []);
  const archivedCount = useMemo(
    () => logbookEntries.filter((e) => e.archived).length,
    [],
  );

  const handleYearChange = (nextYear: string) => {
    setYear(nextYear);
    if (nextYear !== "Semua") {
      const hasArchivedInYear = logbookEntries.some((e) => e.year === nextYear && e.archived);
      if (hasArchivedInYear) {
        setIncludeArchived(true);
      }
    }
  };

  const visibleEntries = useMemo(
    () =>
      filterLogbookEntries({
        category,
        year,
        includeArchived,
      }).map((entry) => localizeLogbookEntry(entry, lang)),
    [category, year, includeArchived, lang],
  );

  const tabs: CategoryFilter[] = ["Semua", ...logbookCategories];

  return (
    <>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.logbook }]} />
      <PageHeader
        eyebrow={t.logbook.eyebrow}
        title={t.logbook.title}
        description={t.logbook.description}
      />

      {/* Low-Friction Filter Controls */}
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t.logbook.title}>
          {tabs.map((tab) => {
            const active = category === tab;
            const label = tab === "Semua" ? t.common.all : getLogbookCategoryLabel(tab, lang);
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab)}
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
          <label htmlFor="logbook-year-filter" className="sr-only">
            {t.common.allYears}
          </label>
          <select
            id="logbook-year-filter"
            value={year}
            onChange={(e) => handleYearChange(e.target.value)}
            className="min-h-11 rounded-lg border border-border bg-card px-3 text-xs font-mono text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        </div>
      </div>

      {/* Scannable Entry Index */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">{t.logbook.emptyState}</p>
          <button
            type="button"
            onClick={() => {
              setCategory("Semua");
              setYear("Semua");
              setIncludeArchived(true);
            }}
            className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-secondary"
          >
            {t.common.showAllWithArchive}
          </button>
        </div>
      ) : (
        <ol className="divide-y divide-border rounded-xl border border-border bg-card">
          {visibleEntries.map((entry) => (
            <li key={entry.slug}>
              <Link
                to="/logbook/$slug"
                params={{ slug: entry.slug }}
                className="group flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-secondary/40 md:flex-row md:items-center md:p-6"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                    <span className="text-foreground font-medium">{entry.code}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-primary">{entry.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(entry.date, lang)}</span>
                    {entry.archived ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{t.common.archived}</span>
                      </>
                    ) : null}
                  </div>

                  <h2 className="mt-1.5 text-base font-bold tracking-tight text-foreground group-hover:text-primary transition-colors md:text-lg">
                    {entry.displayTitle}
                  </h2>

                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground md:text-sm">
                    {entry.displaySummary}
                  </p>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground group-hover:text-primary transition-colors shrink-0">
                  <span className="tabular-nums">
                    {entry.readMinutes} {t.logbook.readUnit}
                  </span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
