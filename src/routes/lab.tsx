import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { MakerContextBlock } from "@/components/common/maker-context-block";
import {
  filterLabItems,
  getLabKindLabel,
  labKinds,
  listLabYears,
  localizeLabItem,
  type LabItem,
  type LabKind,
} from "@/data/lab";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/lab")({
  head: () =>
    pageHead({
      title: "Lab · Experiments & Scratchpad",
      description:
        "Separate space for standalone code utilities, rough WIP sketches, and informal scratchpad notes apart from the main showcase.",
      path: "/lab",
    }),
  component: LabPage,
});

type KindFilter = "all" | LabKind;

function RoughSketchCanvas({ item }: { item: LabItem }) {
  const [accent, ink, paper] = item.paletteHint ?? ["#c2412d", "#2c3545", "#f4efe6"];

  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-border"
      style={{ backgroundColor: paper }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 225" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="225" fill={paper} />
        {/* Subtle technical notebook grid */}
        <path
          d="M0 45 H400 M0 90 H400 M0 135 H400 M0 180 H400 M80 0 V225 M160 0 V225 M240 0 V225 M320 0 V225"
          stroke={ink}
          strokeOpacity="0.08"
          strokeWidth="1"
        />
        {item.sketchStyle === "truss" ? (
          <g fill="none">
            <line x1="24" y1="150" x2="376" y2="150" stroke={ink} strokeOpacity="0.35" strokeWidth="1" />
            <line x1="200" y1="150" x2="40" y2="28" stroke={accent} strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="4 4" />
            <line x1="200" y1="150" x2="360" y2="28" stroke={accent} strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="4 4" />
            <line x1="200" y1="150" x2="35" y2="205" stroke={ink} strokeOpacity="0.45" strokeWidth="1.2" />
            <line x1="200" y1="150" x2="365" y2="205" stroke={ink} strokeOpacity="0.45" strokeWidth="1.2" />
            <path d="M55 40 L345 40 M75 56 L325 56 M105 78 L295 78" stroke={ink} strokeWidth="1.5" strokeOpacity="0.7" />
            <path d="M110 40 L110 150 M290 40 L290 150" stroke={ink} strokeWidth="1.2" strokeOpacity="0.55" />
            <circle cx="200" cy="150" r="3" fill={accent} />
          </g>
        ) : item.sketchStyle === "swatches" ? (
          <g>
            {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
              <rect
                key={`top-${idx}`}
                x={44 + idx * 46}
                y={52}
                width="38"
                height="48"
                rx="3"
                fill={idx < 3 ? accent : ink}
                fillOpacity={0.22 + idx * 0.11}
                stroke={ink}
                strokeOpacity="0.2"
              />
            ))}
            {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
              <rect
                key={`bot-${idx}`}
                x={44 + idx * 46}
                y={114}
                width="38"
                height="48"
                rx="3"
                fill={idx % 2 === 0 ? ink : accent}
                fillOpacity={0.85 - idx * 0.09}
                stroke={ink}
                strokeOpacity="0.2"
              />
            ))}
          </g>
        ) : (
          <g fill="none">
            <path
              d="M40 182 H130 V156 H175 V130 H220 V104 H265 V78 H360"
              stroke={ink}
              strokeWidth="1.6"
              strokeOpacity="0.75"
            />
            <path
              d="M130 120 L265 42 M130 156 L130 120 M175 130 L175 94 M220 104 L220 68 M265 78 L265 42"
              stroke={ink}
              strokeWidth="1.1"
              strokeOpacity="0.5"
            />
            <path
              d="M145 156 L160 142 M190 130 L205 116 M235 104 L250 90"
              stroke={accent}
              strokeWidth="1.2"
              strokeOpacity="0.75"
            />
            <line x1="265" y1="78" x2="360" y2="128" stroke={accent} strokeDasharray="3 3" strokeOpacity="0.5" />
          </g>
        )}
      </svg>
    </div>
  );
}

function LabPage() {
  const { lang, t } = useI18n();
  const [selectedKind, setSelectedKind] = useState<KindFilter>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const years = useMemo(() => listLabYears(), []);

  const filteredItems = useMemo(
    () =>
      filterLabItems({ kind: selectedKind, year: selectedYear }).map((item) =>
        localizeLabItem(item, lang),
      ),
    [selectedKind, selectedYear, lang],
  );

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const kindTabs: KindFilter[] = ["all", ...labKinds];

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.lab }]} />
      <PageHeader
        eyebrow={t.lab.eyebrow}
        title={t.lab.title}
        description={t.lab.description}
        actions={
          <Link
            to="/projects"
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:border-foreground/35 whitespace-nowrap shrink-0"
          >
            {t.lab.backToShowcase} ↗
          </Link>
        }
      />

      {/* Filter Bar */}
      <div className="mb-10 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t.lab.title}>
          {kindTabs.map((tab) => {
            const active = selectedKind === tab;
            const label = tab === "all" ? t.common.all : getLabKindLabel(tab, lang);
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedKind(tab)}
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

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="lab-year-filter" className="sr-only">
            {t.common.allYears}
          </label>
          <select
            id="lab-year-filter"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="min-h-11 rounded-lg border border-border bg-card px-3 font-mono text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">{t.common.allYears}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {t.common.yearPrefix} {y}
              </option>
            ))}
          </select>

          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {t.lab.itemsCount.replace("{count}", String(filteredItems.length))}
          </span>
        </div>
      </div>

      {/* Lab Entries */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">{t.lab.emptyState}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedKind("all");
              setSelectedYear("all");
            }}
            className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-secondary whitespace-nowrap shrink-0"
          >
            {t.lab.resetFilters}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredItems.map((item) => {
            const expanded = Boolean(expandedIds[item.id]);
            return (
              <article
                key={item.id}
                id={item.id}
                className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/25 md:p-6"
              >
                <div
                  className={
                    item.kind === "sketch"
                      ? "grid gap-6 md:grid-cols-[0.42fr_1fr] md:items-start"
                      : "block"
                  }
                >
                  {item.kind === "sketch" ? <RoughSketchCanvas item={item} /> : null}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        <span className="font-medium text-foreground">{item.code}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-primary">{item.kindLabel}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.displayStatus}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.year}</span>
                      </p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {item.tags.join(" / ")}
                      </span>
                    </div>

                    <h2 className="mt-2 text-lg font-bold tracking-tight text-foreground">
                      {item.displayTitle}
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                      {item.displaySummary}
                    </p>

                    {/* Concise 1-line maker teaser when collapsed */}
                    {!expanded ? (
                      <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-foreground/80">
                        {item.displayContextNote.why}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => toggleExpanded(item.id)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/35 whitespace-nowrap shrink-0"
                      >
                        <span>{expanded ? t.lab.hideNote : t.lab.inspectNote}</span>
                        {expanded ? (
                          <ChevronUp className="size-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="size-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {item.href ? (
                        <Link
                          to={item.href as never}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                        >
                          <span>{t.lab.openTool}</span>
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      ) : null}

                      {item.relatedProjectSlug ? (
                        <Link
                          to="/projects/$slug"
                          params={{ slug: item.relatedProjectSlug }}
                          className="inline-flex min-h-11 items-center px-2 font-mono text-xs text-muted-foreground transition-colors hover:text-primary whitespace-nowrap shrink-0"
                        >
                          {t.lab.relatedProjectPrefix}: {item.relatedProjectSlug} →
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>

                {expanded ? (
                  <MakerContextBlock note={item.displayContextNote} className="mt-5" compact />
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </SiteShell>
  );
}
