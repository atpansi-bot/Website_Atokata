import { formatDateTime, relativeTime } from "@/lib/utils";
import type { WtFreshnessInfo } from "@/lib/walkthruism/types";
import { CheckCircle2, AlertTriangle, RefreshCw, Database, Clock, Calendar } from "lucide-react";

interface DataFreshnessProps {
  freshness?: WtFreshnessInfo | null;
  className?: string;
}

export function DataFreshnessCard({ freshness, className = "" }: DataFreshnessProps) {
  if (!freshness) return null;

  const isFallback = Boolean(freshness.isSnapshotFallback || freshness.freshness === "snapshot-fallback");
  const isUnavailable = freshness.freshness === "unavailable" || freshness.sourceStatus === "unavailable";
  const isLive = !isFallback && !isUnavailable;

  const generatedAt = freshness.generatedAt || null;
  const sourceUpdatedAt = freshness.sourceUpdatedAt || freshness.snapshotTimestamp || generatedAt;
  const datasetVersion = freshness.datasetVersion || "v1.0.0";
  const sourceName = freshness.ingestionSource || freshness.primarySource || "Jamstack static pipeline";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs transition-all ${className}`}
      aria-label="Informasi Kesegaran Data"
    >
      {/* Top status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Database className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">Kesegaran Data (Data Freshness)</h3>
            <p className="text-[11px] text-muted-foreground">
              Metadata sinkronisasi dataset Walkthruism
            </p>
          </div>
        </div>

        {/* Live indicator badge */}
        <div className="flex items-center gap-1.5">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <CheckCircle2 className="h-3.5 w-3.5" />
              Data Terkini (Live)
            </span>
          ) : isFallback ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <AlertTriangle className="h-3.5 w-3.5" />
              Cadangan Terakhir (Snapshot)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 text-xs font-bold text-rose-700 dark:text-rose-300">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Offline
            </span>
          )}
        </div>
      </div>

      {/* Warning callout for snapshot fallback */}
      {isFallback && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="leading-relaxed">
            <span className="font-semibold">Perhatian:</span>{" "}
            {freshness.warning || "Sumber utama sedang offline. Menampilkan snapshot data valid terakhir yang tersimpan secara deterministik tanpa manipulasi data."}
          </div>
        </div>
      )}

      {/* Freshness fields grid */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* Dataset Version */}
        <div className="rounded-xl border border-border/70 bg-secondary/30 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Database className="h-3.5 w-3.5 text-primary" />
            <span>Versi Dataset</span>
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold text-foreground">
            {datasetVersion}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
            Jalur: {sourceName}
          </p>
        </div>

        {/* Source Last Updated */}
        <div className="rounded-xl border border-border/70 bg-secondary/30 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Update Sumber</span>
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold text-foreground" suppressHydrationWarning>
            {sourceUpdatedAt ? formatDateTime(sourceUpdatedAt) : "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground" suppressHydrationWarning>
            {sourceUpdatedAt ? relativeTime(sourceUpdatedAt) : "Belum tercatat"}
          </p>
        </div>

        {/* Dataset Generated At */}
        <div className="rounded-xl border border-border/70 bg-secondary/30 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span>Waktu Dibuat</span>
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold text-foreground" suppressHydrationWarning>
            {generatedAt ? formatDateTime(generatedAt) : "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground" suppressHydrationWarning>
            {generatedAt ? `Kompilasi ${relativeTime(generatedAt)}` : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}

export function DataFreshnessBar({ freshness, className = "" }: DataFreshnessProps) {
  if (!freshness) return null;

  const isFallback = Boolean(freshness.isSnapshotFallback || freshness.freshness === "snapshot-fallback");
  const isLive = !isFallback && freshness.freshness !== "unavailable";

  const sourceUpdatedAt = freshness.sourceUpdatedAt || freshness.snapshotTimestamp || freshness.generatedAt;
  const datasetVersion = freshness.datasetVersion || "v1.0.0";

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/60 px-3.5 py-2 text-xs text-muted-foreground shadow-2xs ${className}`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            isLive ? "bg-emerald-500 animate-pulse" : isFallback ? "bg-amber-500" : "bg-rose-500"
          }`}
          aria-hidden="true"
        />
        <span className="font-semibold text-foreground">Katalog Walkthruism</span>
        <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] font-bold text-foreground">
          {datasetVersion}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-[11px]">
        {sourceUpdatedAt && (
          <span className="flex items-center gap-1">
            <RefreshCw className="h-3 w-3" />
            Sumber: <span className="font-medium text-foreground" suppressHydrationWarning>{relativeTime(sourceUpdatedAt)}</span>
          </span>
        )}
        {freshness.generatedAt && (
          <span className="hidden sm:inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Kompilasi: <span className="font-medium text-foreground" suppressHydrationWarning>{formatDateTime(freshness.generatedAt)}</span>
          </span>
        )}
      </div>
    </div>
  );
}
