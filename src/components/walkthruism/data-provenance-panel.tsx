import { formatDate } from "@/lib/utils";
import type { CatalogProvenance } from "@/lib/walkthruism/provenance";

type Props = {
  provenance: CatalogProvenance | null;
  recordUpdatedAt?: string;
  ratingSource?: string;
  lang: string;
};

function displayDate(value: string | null | undefined, lang: string, unavailable: string) {
  return value ? formatDate(value, lang) : unavailable;
}

export function DataProvenancePanel({ provenance, recordUpdatedAt, ratingSource, lang }: Props) {
  const isId = lang === "id";
  const unavailable = isId ? "Tidak dicatat" : "Not recorded";
  const fallback = provenance?.isSnapshotFallback ?? false;
  const freshnessLabel = provenance?.freshness ?? provenance?.sourceStatus;
  const statusLabel =
    freshnessLabel === "live"
      ? isId ? "SUMBER TERVERIFIKASI" : "SOURCE CHECKED"
      : freshnessLabel === "snapshot-fallback"
        ? isId ? "SNAPSHOT CADANGAN" : "SNAPSHOT FALLBACK"
        : freshnessLabel === "stale"
          ? isId ? "PERLU DITINJAU" : "NEEDS REVIEW"
          : (freshnessLabel ?? (isId ? "Status tidak diketahui" : "Status unavailable"));
  const catalogUpdatedAt = provenance?.sourceUpdatedAt ?? provenance?.generatedAt ?? recordUpdatedAt;

  return (
    <section className="wt-provenance mt-8 rounded-lg border border-border bg-card/60 p-4 sm:p-5" aria-labelledby="wt-provenance-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold tracking-[.14em] text-muted-foreground">
            {isId ? "CATATAN / ASAL DATA" : "RECORD / DATA LINEAGE"}
          </p>
          <h2 id="wt-provenance-title" className="mt-1 text-lg font-semibold tracking-tight text-foreground">
            {isId ? "Jejak katalog" : "Catalog provenance"}
          </h2>
        </div>
        <span className={`rounded-sm border px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${fallback ? "border-amber-500/40 text-amber-700 dark:text-amber-300" : "border-border text-muted-foreground"}`}>
          {statusLabel}
        </span>
      </div>
      <dl className="mt-4 text-sm">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {isId ? "Katalog diperbarui" : "Catalog updated"}
          </dt>
          <dd className="mt-1 font-medium tabular-nums text-foreground">{displayDate(catalogUpdatedAt, lang, unavailable)}</dd>
        </div>
      </dl>
      <details className="mt-4 border-t border-border/70 pt-3">
        <summary className="cursor-pointer text-xs font-semibold text-foreground">
          {isId ? "Rincian sumber dan kelengkapan data" : "Source and data coverage details"}
        </summary>
        <div className="mt-4">
          <dl className="grid gap-x-5 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{isId ? "Catatan game diperbarui" : "Game record updated"}</dt>
              <dd className="mt-1 font-medium tabular-nums text-foreground">{displayDate(recordUpdatedAt, lang, unavailable)}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{isId ? "Sumber diperbarui" : "Source snapshot updated"}</dt>
              <dd className="mt-1 font-medium tabular-nums text-foreground">{displayDate(provenance?.sourceUpdatedAt, lang, unavailable)}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{isId ? "Indeks dibuat" : "Catalog generated"}</dt>
              <dd className="mt-1 font-medium tabular-nums text-foreground">{displayDate(provenance?.generatedAt, lang, unavailable)}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{isId ? "Versi dataset" : "Dataset version"}</dt>
              <dd className="mt-1 break-all font-mono text-xs text-foreground">{provenance?.datasetVersion ?? unavailable}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{isId ? "Sumber impor" : "Ingestion source"}</dt>
              <dd className="mt-1 font-mono text-xs text-foreground">{provenance?.ingestionSource ?? unavailable}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{isId ? "Sumber rating" : "Rating source"}</dt>
              <dd className="mt-1 text-foreground">{ratingSource ?? unavailable}</dd>
            </div>
          </dl>
          <div className="mt-5 border-t border-border/70 pt-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[.12em] text-muted-foreground">{isId ? "KELENGKAPAN DATASET" : "DATASET COVERAGE"}</p>
            <dl className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-[11px] text-muted-foreground">{isId ? "Record inti lengkap" : "Complete core records"}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                  {provenance?.completeGameRecords != null && provenance.totalGames != null ? `${provenance.completeGameRecords}/${provenance.totalGames}` : unavailable}
                  {provenance?.gameCompletenessPercent != null ? <span className="ml-1 text-xs font-normal text-muted-foreground">({provenance.gameCompletenessPercent}%)</span> : null}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">{isId ? "Rating pihak ketiga" : "Third-party ratings"}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                  {provenance?.ratedGames != null && provenance.totalRatings != null ? `${provenance.ratedGames}/${provenance.totalRatings}` : unavailable}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">{isId ? "Panduan dengan referensi" : "Guides with references"}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                  {provenance?.guidesWithReferences != null && provenance.totalGuides != null ? `${provenance.guidesWithReferences}/${provenance.totalGuides}` : unavailable}
                </dd>
              </div>
            </dl>
          </div>
          <p className="mt-4 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground">
            {isId
              ? "Tanggal pembaruan catatan, snapshot sumber, dan pembuatan indeks menunjukkan proses yang berbeda. Metadata ini menjelaskan tingkat dataset, bukan verifikasi terpisah untuk setiap klaim."
              : "The record edit date, source snapshot, and index generation date describe different steps. This is dataset-level lineage, not a separate verification claim for every field."}
            {provenance?.freshnessWindowDays != null ? ` ${isId ? "Jendela kesegaran:" : "Freshness window:"} ${provenance.freshnessWindowDays} ${isId ? "hari." : "days."}` : ""}
            {provenance?.freshnessWarning ? ` ${provenance.freshnessWarning}` : fallback ? (isId ? " Data ini berasal dari snapshot cadangan." : " This record is being served from a fallback snapshot.") : ""}
          </p>
        </div>
      </details>
    </section>
  );
}
