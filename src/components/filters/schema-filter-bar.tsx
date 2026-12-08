import { useState, useEffect } from "react";
import type { FilterDefinition, FilterValues } from "@/lib/filters/schema";
import { SlidersHorizontal, RotateCcw, X, Check, Search } from "lucide-react";

interface SchemaFilterBarProps {
  definitions: FilterDefinition[];
  values: FilterValues;
  onChange: (newValues: FilterValues) => void;
  onReset: () => void;
  totalResultsCount?: number;
  className?: string;
}

export function SchemaFilterBar({
  definitions,
  values,
  onChange,
  onReset,
  totalResultsCount,
  className = "",
}: SchemaFilterBarProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Group definitions
  const globalFilters = definitions.filter((d) => d.group === "global");
  const gameSpecificFilters = definitions.filter((d) => d.group === "game-specific");

  // Calculate active filter count
  const activeCount = Object.entries(values).filter(
    ([k, v]) => v !== undefined && v !== "" && v !== null && (k !== "search" || (typeof v === "string" && v.trim())),
  ).length;

  // Handle escape key to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileDrawerOpen]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen]);

  const updateField = (id: string, val: string | number | undefined) => {
    onChange({
      ...values,
      [id]: val,
    });
  };

  const renderControl = (def: FilterDefinition) => {
    const currentVal = values[def.id];

    if (def.kind === "search") {
      return (
        <div className="relative">
          <label htmlFor={`filter-${def.id}`} className="sr-only">
            {def.label}
          </label>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            id={`filter-${def.id}`}
            type="search"
            value={typeof currentVal === "string" ? currentVal : ""}
            onChange={(e) => updateField(def.id, e.target.value || undefined)}
            placeholder={def.placeholder || `Cari ${def.label}...`}
            className="min-h-[44px] w-full rounded-xl border border-border/80 bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      );
    }

    if (def.kind === "select") {
      return (
        <div>
          <label htmlFor={`filter-${def.id}`} className="block text-xs font-medium text-foreground mb-1">
            {def.label}
          </label>
          <select
            id={`filter-${def.id}`}
            value={currentVal !== undefined ? String(currentVal) : ""}
            onChange={(e) => updateField(def.id, e.target.value || undefined)}
            className="min-h-[44px] w-full rounded-xl border border-border/80 bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Semua {def.label}</option>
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
        <div>
          <div className="flex justify-between items-center mb-1">
            <label htmlFor={`filter-${def.id}`} className="text-xs font-medium text-foreground">
              {def.label}
            </label>
            <span className="font-mono text-xs font-semibold text-primary">
              {currentVal !== undefined ? currentVal : "Semua"}
            </span>
          </div>
          <input
            id={`filter-${def.id}`}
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

    // Default text input
    return (
      <div>
        <label htmlFor={`filter-${def.id}`} className="block text-xs font-medium text-foreground mb-1">
          {def.label}
        </label>
        <input
          id={`filter-${def.id}`}
          type="text"
          value={currentVal !== undefined ? String(currentVal) : ""}
          onChange={(e) => updateField(def.id, e.target.value || undefined)}
          placeholder={def.placeholder || `Filter ${def.label}...`}
          className="min-h-[44px] w-full rounded-xl border border-border/80 bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    );
  };

  const filterFormContent = (
    <div className="space-y-6">
      {/* Global filters */}
      {globalFilters.length > 0 && (
        <section aria-labelledby="global-filters-heading">
          <h4 id="global-filters-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Kriteria Global
          </h4>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {globalFilters.map((def) => (
              <div key={def.id}>{renderControl(def)}</div>
            ))}
          </div>
        </section>
      )}

      {/* Game-specific filters (only shown if supported) */}
      {gameSpecificFilters.length > 0 && (
        <section aria-labelledby="game-specific-filters-heading" className="pt-4 border-t border-border/50">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <h4 id="game-specific-filters-heading" className="text-xs font-semibold uppercase tracking-wider text-primary">
              Kriteria Khusus Game ({gameSpecificFilters.length} Filter Aktif)
            </h4>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {gameSpecificFilters.map((def) => (
              <div key={def.id}>{renderControl(def)}</div>
            ))}
          </div>
        </section>
      )}
    </div>
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Desktop Card View */}
      <div className="hidden lg:block rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-primary" />
            <h3 className="text-base font-bold tracking-tight text-foreground">Filters</h3>
            {activeCount > 0 && (
              <span className="rounded-md border border-border bg-secondary text-foreground font-mono text-xs px-2 py-0.5 font-semibold">
                {activeCount}
              </span>
            )}
          </div>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-2"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
        {filterFormContent}
      </div>

      {/* Mobile Sticky Trigger Bar */}
      <div className="lg:hidden sticky bottom-4 z-30 mx-auto max-w-sm px-2">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card/95 p-2 shadow-xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-expanded={mobileDrawerOpen}
            aria-controls="mobile-filter-drawer"
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
            {activeCount > 0 && (
              <span className="rounded-md bg-background text-foreground px-2 py-0.5 text-xs font-mono font-bold">
                {activeCount}
              </span>
            )}
          </button>

          {activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset filters"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-border bg-secondary text-secondary-foreground text-xs hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer / Bottom Sheet */}
      {mobileDrawerOpen && (
        <div
          id="mobile-filter-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Panel filter mobile"
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/60 backdrop-blur-xs transition-opacity"
        >
          {/* Backdrop click to dismiss */}
          <div
            className="absolute inset-0"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Bottom sheet container */}
          <div className="relative z-10 max-h-[85vh] w-full rounded-t-3xl bg-background border-t border-border flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            {/* Sheet Handle */}
            <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full mx-auto mt-3" />

            {/* Sheet Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-primary" />
                <h3 className="text-base font-bold tracking-tight text-foreground">Filters</h3>
                {activeCount > 0 && (
                  <span className="rounded-md border border-border bg-secondary text-foreground font-mono text-xs px-2 py-0.5 font-semibold">
                    {activeCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close filter panel"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Sheet Body */}
            <div className="flex-1 overflow-y-auto p-5 overscroll-contain">
              {filterFormContent}
            </div>

            {/* Sheet Footer / Sticky Action Bar */}
            <div className="p-4 border-t border-border/60 bg-card/80 backdrop-blur-md flex items-center gap-3">
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                  }}
                  className="min-h-[44px] px-4 rounded-xl border border-border/80 text-xs font-medium text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Terapkan Filter {totalResultsCount !== undefined ? `(${totalResultsCount} item)` : ""}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
