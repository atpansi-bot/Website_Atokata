import { useState, useRef, useEffect } from "react";
import { ArrowDownUp, Check } from "lucide-react";

export interface SortOption<T = string> {
  id: T;
  label: string;
}

export interface SortMenuProps<T = string> {
  options: SortOption<T>[];
  activeSort: T;
  onChange: (sortId: T) => void;
  className?: string;
  label?: string;
}

export function SortMenu<T extends string = string>({
  options,
  activeSort,
  onChange,
  className = "",
  label = "Urutkan",
}: SortMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      window.addEventListener("mousedown", handleClickOutside);
    }
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    }
    if (open) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const activeOption = options.find((o) => o.id === activeSort);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`${label}, saat ini: ${activeOption?.label || activeSort}`}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border/80 bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-2xs"
      >
        <ArrowDownUp className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <span>{label}:</span>
        <strong className="font-semibold text-primary">{activeOption?.label || activeSort}</strong>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute right-0 top-full mt-2 z-40 w-48 rounded-2xl border border-border/80 bg-card p-1.5 shadow-xl backdrop-blur-md animate-in fade-in-50 zoom-in-95 duration-150"
        >
          {options.map((opt) => {
            const isSelected = opt.id === activeSort;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={`flex w-full min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected ? "bg-secondary text-primary font-semibold" : "text-foreground"
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
