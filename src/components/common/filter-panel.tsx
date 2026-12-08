import { useState } from "react";
import type { FilterDefinition, FilterValues } from "@/lib/filters/schema";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { Drawer } from "./drawer";

export interface FilterPanelProps {
  definitions: FilterDefinition[];
  values: FilterValues;
  onChange: (newValues: FilterValues) => void;
  onReset: () => void;
  title?: string;
  className?: string;
}

export function FilterPanel({
  definitions,
  values,
  onChange,
  onReset,
  title = "Filter Data",
  className = "",
}: FilterPanelProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeCount = Object.entries(values).filter(
    ([k, v]) => v !== undefined && v !== "" && v !== null && (k !== "search" || (typeof v === "string" && v.trim())),
  ).length;

  const updateField = (id: string, val: string | number | undefined) => {
    onChange({
      ...values,
      [id]: val,
    });
  };

  const renderField = (def: FilterDefinition) => {
    const currentVal = values[def.id];

    if (def.kind === "select") {
      return (
        <div key={def.id}>
          <label htmlFor={`filter-panel-${def.id}`} className="block text-xs font-medium text-foreground mb-1">
            {def.label}
          </label>
          <select
            id={`filter-panel-${def.id}`}
            value={currentVal !== undefined ? String(currentVal) : ""}
            onChange={(e) => updateField(def.id, e.target.value || undefined)}
            className="min-h-[44px] w-full rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All {def.label}</option>
            {def.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (def.kind === "range") {
      const numVal = typeof currentVal === "number" ? currentVal : def.min || 0;
      return (
        <div key={def.id}>
          <div className="flex justify-between items-center mb-1">
            <label htmlFor={`filter-panel-${def.id}`} className="text-xs font-medium text-foreground">
              {def.label}
            </label>
            <span className="font-mono text-xs font-semibold text-primary">
              {currentVal !== undefined ? currentVal : "All"}
            </span>
          </div>
          <input
            id={`filter-panel-${def.id}`}
            type="range"
            min={def.min ?? 0}
            max={def.max ?? 100}
            step={def.step ?? 1}
            value={numVal}
            onChange={(e) => updateField(def.id, Number(e.target.value))}
            className="min-h-[44px] w-full accent-primary cursor-pointer"
          />
        </div>
      );
    }

    return (
      <div key={def.id}>
        <label htmlFor={`filter-panel-${def.id}`} className="block text-xs font-medium text-foreground mb-1">
          {def.label}
        </label>
        <input
          id={`filter-panel-${def.id}`}
          type="text"
          value={currentVal !== undefined ? String(currentVal) : ""}
          onChange={(e) => updateField(def.id, e.target.value || undefined)}
          placeholder={def.placeholder || `Filter ${def.label}...`}
          className="min-h-[44px] w-full rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    );
  };

  const fieldsContent = (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {definitions.map(renderField)}
    </div>
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Desktop Filter Panel */}
      <div className="hidden lg:block rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-border)]">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-border/50">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-primary" />
            <h3 className="font-serif text-lg font-medium text-foreground">{title}</h3>
            {activeCount > 0 && (
              <span className="rounded-full bg-primary/10 text-primary font-mono text-xs px-2 py-0.5 font-semibold">
                {activeCount} active
              </span>
            )}
          </div>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All
            </button>
          )}
        </div>
        {fieldsContent}
      </div>

      {/* Mobile Drawer Trigger */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <span>Open Filter Panel</span>
          {activeCount > 0 && (
            <span className="rounded-full bg-primary text-primary-foreground font-mono text-xs px-2 py-0.5">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={title}
        description={activeCount > 0 ? `${activeCount} active filters.` : "Adjust filter criteria."}
        footer={
          <div className="flex items-center gap-3">
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onReset}
                className="min-h-[44px] px-4 rounded-xl border border-border/80 text-xs font-medium text-foreground hover:bg-secondary"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="flex-1 min-h-[44px] rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Done & Apply
            </button>
          </div>
        }
      >
        {fieldsContent}
      </Drawer>
    </div>
  );
}
