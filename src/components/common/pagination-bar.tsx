import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationState } from "@/lib/pagination";

interface PaginationBarProps<T> {
  pagination: PaginationState<T>;
  className?: string;
}

export function PaginationBar<T>({ pagination, className = "" }: PaginationBarProps<T>) {
  const {
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    setPage,
    nextPage,
    prevPage,
    canNext,
    canPrev,
    pageSize,
    setPageSize,
  } = pagination;

  if (totalItems === 0) return null;

  // Build a smart window of page numbers
  const pages: number[] = [];
  const maxButtons = 5;
  let start = Math.max(1, currentPage - Math.floor(maxButtons / 2));
  const end = Math.min(totalPages, start + maxButtons - 1);
  if (end - start + 1 < maxButtons) {
    start = Math.max(1, end - maxButtons + 1);
  }
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <nav
      aria-label="Paginasi data"
      className={`flex flex-col sm:flex-row items-center justify-between gap-4 py-4 border-t border-border/50 text-xs text-muted-foreground ${className}`}
    >
      {/* 1. Item count indicator */}
      <div aria-live="polite" className="text-center sm:text-left">
        Menampilkan{" "}
        <strong className="text-foreground font-mono">
          {totalItems > 0 ? startIndex + 1 : 0}–{endIndex}
        </strong>{" "}
        dari <strong className="text-foreground font-mono">{totalItems}</strong> item
      </div>

      {/* 2. Controls: Previous, Page Numbers, Next */}
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          onClick={prevPage}
          disabled={!canPrev}
          aria-label="Halaman sebelumnya"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border/60 bg-card px-3 py-2 text-foreground font-medium transition-colors hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          <span>Sebelumnya</span>
        </button>

        {start > 1 && (
          <>
            <button
              type="button"
              onClick={() => setPage(1)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border/60 bg-card px-3 py-2 font-mono text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              1
            </button>
            {start > 2 && <span className="px-1 text-muted-foreground">…</span>}
          </>
        )}

        {pages.map((p) => {
          const isActive = p === currentPage;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border px-3 py-2 font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border/60 bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {p}
            </button>
          );
        })}

        {end < totalPages && (
          <>
            {end < totalPages - 1 && <span className="px-1 text-muted-foreground">…</span>}
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border/60 bg-card px-3 py-2 font-mono text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={nextPage}
          disabled={!canNext}
          aria-label="Halaman selanjutnya"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border/60 bg-card px-3 py-2 text-foreground font-medium transition-colors hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span>Selanjutnya</span>
          <ChevronRight className="h-4 w-4 ml-1" />
        </button>
      </div>

      {/* 3. Page size selector */}
      <div className="flex items-center gap-2">
        <label htmlFor="page-size-select" className="text-muted-foreground whitespace-nowrap">
          Per halaman:
        </label>
        <select
          id="page-size-select"
          value={pageSize}
          onChange={(e) => setPageSize(Number(e.target.value))}
          className="min-h-[44px] rounded-lg border border-border/60 bg-background px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="12">12</option>
          <option value="24">24</option>
          <option value="48">48</option>
        </select>
      </div>
    </nav>
  );
}
