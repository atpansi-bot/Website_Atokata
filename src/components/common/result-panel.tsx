import { AlertTriangle, TrendingUp } from "lucide-react";

export interface MetricItem {
  label: string;
  value: string | number;
  subtext?: string;
  highlight?: boolean;
}

export interface FactorItem {
  key: string;
  label: string;
  value: number | string;
}

export interface ResultPanelProps {
  title?: string;
  description?: string;
  metrics: MetricItem[];
  factors?: FactorItem[];
  warnings?: string[];
  className?: string;
}

export function ResultPanel({
  title = "Hasil Kalkulasi",
  description,
  metrics,
  factors = [],
  warnings = [],
  className = "",
}: ResultPanelProps) {
  return (
    <div className={`rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-[var(--shadow-border)] space-y-6 ${className}`}>
      {/* Title */}
      <div>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="font-serif text-lg font-bold text-foreground">{title}</h3>
        </div>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>

      {/* Main Metric Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-xl border p-4 ${
              m.highlight
                ? "border-primary/30 bg-primary/5"
                : "border-border/60 bg-secondary/30"
            }`}
          >
            <span className={`text-[11px] font-semibold uppercase tracking-wider block ${
              m.highlight ? "text-primary" : "text-muted-foreground"
            }`}>
              {m.label}
            </span>
            <span className="mt-1 text-2xl sm:text-3xl font-mono font-bold text-foreground block tabular-nums">
              {typeof m.value === "number" ? m.value.toLocaleString() : m.value}
            </span>
            {m.subtext && <span className="mt-0.5 text-[11px] text-muted-foreground block">{m.subtext}</span>}
          </div>
        ))}
      </div>

      {/* Breakdown Factors */}
      {factors.length > 0 && (
        <div className="border-t border-border/50 pt-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Faktor Nilai Rincian
          </h4>
          <ul className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3 text-muted-foreground">
            {factors.map((f) => (
              <li key={f.key} className="flex justify-between rounded-lg bg-background/50 px-3 py-2 border border-border/40">
                <span>{f.label}</span>
                <span className="font-mono text-foreground font-semibold">
                  {typeof f.value === "number" ? f.value.toFixed(3) : f.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="rounded-xl border border-warn/30 bg-warn/10 p-3.5 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <ul className="space-y-1">
            {warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
