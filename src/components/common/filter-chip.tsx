import { X } from "lucide-react";

export interface FilterChipProps {
  id: string;
  label: string;
  value?: string;
  onRemove: (id: string) => void;
  className?: string;
  disabled?: boolean;
}

/**
 * Functional interactive filter chip.
 * - Used ONLY for active filter tags that can be cleared/dismissed.
 * - Includes explicit aria-label and accessible touch target.
 */
export function FilterChip({
  id,
  label,
  value,
  onRemove,
  className = "",
  disabled = false,
}: FilterChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-secondary/80 px-2.5 py-1 text-xs text-secondary-foreground transition-colors hover:border-primary/50 ${className}`}
    >
      <span className="font-medium text-foreground">{label}</span>
      {value && <span className="text-muted-foreground font-mono">: {value}</span>}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onRemove(id)}
        aria-label={`Hapus filter ${label}${value ? ` ${value}` : ""}`}
        className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:opacity-40"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </span>
  );
}
