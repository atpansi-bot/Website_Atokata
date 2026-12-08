import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Badge({
  className,
  tone = "default",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "ok" | "warn" | "muted" | "coral" | "blue" | "lavender" | "pink";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-medium tracking-tight border whitespace-nowrap shrink-0",
        tone === "default" && "bg-secondary text-secondary-foreground border-border",
        tone === "ok" && "bg-emerald-50/70 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/70",
        tone === "warn" && "bg-amber-50/70 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/70",
        tone === "muted" && "bg-muted text-muted-foreground border-border",
        tone === "coral" && "bg-accent text-accent-foreground border-primary/25",
        tone === "blue" && "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800/60 dark:text-slate-200 dark:border-slate-700",
        tone === "lavender" && "bg-secondary text-secondary-foreground border-border",
        tone === "pink" && "bg-accent text-accent-foreground border-primary/25",
        className,
      )}
      {...props}
    />
  );
}
