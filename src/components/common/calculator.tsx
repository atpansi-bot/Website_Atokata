import { useState, useMemo } from "react";
import { Calculator as CalcIcon, Download } from "lucide-react";
import { ResultPanel, type MetricItem, type FactorItem } from "./result-panel";
import { ExportModal } from "./export-modal";

export interface CalculatorParam {
  key: string;
  label: string;
  type: "number" | "select" | "slider";
  defaultValue: number | string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ label: string; value: string }>;
  description?: string;
}

export interface CalculatorProps {
  title: string;
  description?: string;
  params: CalculatorParam[];
  calculate: (values: Record<string, any>) => {
    metrics: MetricItem[];
    factors?: FactorItem[];
    warnings?: string[];
  };
  className?: string;
}

export function Calculator({
  title,
  description,
  params,
  calculate,
  className = "",
}: CalculatorProps) {
  const [exportOpen, setExportOpen] = useState(false);
  const initialValues = useMemo(() => {
    const init: Record<string, any> = {};
    for (const p of params) {
      init[p.key] = p.defaultValue;
    }
    return init;
  }, [params]);

  const [values, setValues] = useState<Record<string, any>>(initialValues);

  const result = useMemo(() => {
    return calculate(values);
  }, [calculate, values]);

  const handleChange = (key: string, val: any) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <section className={`space-y-6 ${className}`}>
      {/* Parameter Input Form */}
      <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-[var(--shadow-border)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-border/50">
          <div className="flex items-center gap-2">
            <CalcIcon className="h-5 w-5 text-primary" />
            <div>
              <h3 className="font-serif text-lg font-bold text-foreground">{title}</h3>
              {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary active:scale-95 transition-all"
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            Export Hasil Kalkulasi
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {params.map((p) => {
            const currentVal = values[p.key] ?? p.defaultValue;

            if (p.type === "select" && p.options) {
              return (
                <div key={p.key}>
                  <label htmlFor={`calc-param-${p.key}`} className="block text-xs font-medium text-foreground mb-1">
                    {p.label}
                  </label>
                  <select
                    id={`calc-param-${p.key}`}
                    value={String(currentVal)}
                    onChange={(e) => handleChange(p.key, e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {p.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            return (
              <div key={p.key}>
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor={`calc-param-${p.key}`} className="text-xs font-medium text-foreground">
                    {p.label}
                  </label>
                  {p.type === "slider" && (
                    <span className="font-mono text-xs font-semibold text-primary">
                      {currentVal}
                    </span>
                  )}
                </div>
                {p.type === "slider" ? (
                  <input
                    id={`calc-param-${p.key}`}
                    type="range"
                    min={p.min ?? 0}
                    max={p.max ?? 100}
                    step={p.step ?? 1}
                    value={Number(currentVal)}
                    onChange={(e) => handleChange(p.key, Number(e.target.value))}
                    className="min-h-[44px] w-full accent-primary cursor-pointer"
                  />
                ) : (
                  <input
                    id={`calc-param-${p.key}`}
                    type="number"
                    step={p.step ?? "any"}
                    value={currentVal}
                    onChange={(e) => handleChange(p.key, Number(e.target.value))}
                    className="min-h-[44px] w-full rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Result Panel */}
      <ResultPanel
        title={`Hasil: ${title}`}
        metrics={result.metrics}
        factors={result.factors}
        warnings={result.warnings}
      />

      {/* Client-Side Export Modal */}
      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        payload={{
          kind: "calculator",
          title,
          inputs: params.map((p) => ({
            label: p.label,
            value: values[p.key] ?? p.defaultValue,
          })),
          metrics: result.metrics.map((m) => ({
            label: m.label,
            value: m.value,
            unit: (m as { unit?: string }).unit ?? m.subtext,
            status: (m as { status?: "good" | "neutral" | "bad" }).status,
          })),
          factors: (result.factors || []).map((f) => ({
            label: f.label,
            impact: (f as { impact?: string | number }).impact ?? f.value,
            description: (f as { description?: string }).description,
          })),
          recommendation: result.warnings?.join(" • "),
        }}
      />
    </section>
  );
}
