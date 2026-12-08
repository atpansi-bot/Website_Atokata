import { ExternalLink, ShieldCheck, Scale, Database, Clock, Info } from "lucide-react";
import type { LegalContentMetadata } from "@/lib/attribution/schema";
import { DATASET_VERSION } from "@/lib/attribution/versioning";

export interface LegalAttributionCardProps {
  metadata: LegalContentMetadata;
  className?: string;
  compact?: boolean;
}

export function LegalAttributionCard({
  metadata,
  className = "",
  compact = false,
}: LegalAttributionCardProps) {
  const { sourceAttribution, copyrightHolder, officialWebsite, license, dataSource, disclaimer } = metadata;

  const confidenceBadge = (() => {
    switch (sourceAttribution.confidence) {
      case "official":
        return {
          label: "Sumber Resmi Penerbit",
          cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        };
      case "verified":
        return {
          label: "Terverifikasi Komunitas",
          cls: "bg-sky-500/10 text-sky-400 border-sky-500/20",
        };
      case "community":
        return {
          label: "Dokumentasi Komunitas / API Terbuka",
          cls: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        };
      default:
        return {
          label: "Data Provisial Riset",
          cls: "bg-slate-500/10 text-slate-400 border-slate-500/20",
        };
    }
  })();

  const formattedDate = (() => {
    try {
      return new Date(sourceAttribution.sourceUpdatedAt).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return sourceAttribution.sourceUpdatedAt;
    }
  })();

  if (compact) {
    return (
      <div className={`rounded-xl border border-border/70 bg-card/60 p-3.5 text-xs ${className}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-mono font-medium ${confidenceBadge.cls}`}>
              {confidenceBadge.label}
            </span>
            <span className="text-muted-foreground text-[11px]">
              Hak Cipta: <strong className="text-foreground">{copyrightHolder}</strong>
            </span>
          </div>
          {officialWebsite && (
            <a
              href={officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
            >
              Situs Resmi <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Atribusi Sumber & Legalitas Konten"
      className={`rounded-2xl border border-border/80 bg-card p-5 shadow-[var(--shadow-border)] space-y-4 ${className}`}
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-primary" />
          <h3 className="font-serif text-sm font-bold text-foreground">
            Atribusi Sumber & Legalitas Konten
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-mono font-semibold ${confidenceBadge.cls}`}>
            <ShieldCheck className="h-3 w-3" />
            {confidenceBadge.label}
          </span>
          <span className="rounded-md border border-border/60 bg-muted/30 px-2 py-0.5 text-[10px] font-mono text-muted-foreground">
            v{DATASET_VERSION}
          </span>
        </div>
      </div>

      {/* Metadata Grid */}
      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        {/* 1. Copyright Holder */}
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
            Pemegang Hak Cipta & Merek
          </div>
          <div className="font-semibold text-foreground">{copyrightHolder}</div>
          {officialWebsite && (
            <a
              href={officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-medium"
            >
              Kunjungi Situs Resmi Game <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {/* 2. Source Provenance */}
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
            Sumber Data Primer
          </div>
          <div className="font-semibold text-foreground">{sourceAttribution.source}</div>
          <div className="mt-1 flex items-center justify-between text-[11px]">
            {sourceAttribution.sourceUrl ? (
              <a
                href={sourceAttribution.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
              >
                Tautan Sumber Data <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span className="text-muted-foreground">Dokumentasi Terbuka</span>
            )}
            <span className="flex items-center gap-1 text-muted-foreground text-[10px] font-mono">
              <Clock className="h-3 w-3" />
              {formattedDate}
            </span>
          </div>
        </div>

        {/* 3. Methodology & License */}
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-3 sm:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-0.5 flex items-center gap-1">
                <Database className="h-3 w-3" /> Metodologi Pengumpulan Data
              </div>
              <div className="text-[11px] text-muted-foreground">{dataSource}</div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-0.5">
                Klasifikasi Lisensi Informasi
              </div>
              <div className="text-[11px] text-muted-foreground">{license}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Non-Claim Disclaimer */}
      <div className="rounded-xl border border-border/60 bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground flex items-start gap-2.5">
        <Info className="h-4 w-4 shrink-0 text-muted-foreground/80 mt-0.5" />
        <div>
          <strong className="text-foreground">Pernyataan Hak & Non-Klaim: </strong>
          {disclaimer}
        </div>
      </div>
    </section>
  );
}
