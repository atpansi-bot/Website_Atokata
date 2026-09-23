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
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tracking-wide border transition-transform duration-100",
        tone === "default" && "bg-secondary text-secondary-foreground border-border/80",
        tone === "ok" && "bg-emerald-50 text-emerald-700 border-emerald-300",
        tone === "warn" && "bg-amber-50 text-amber-800 border-amber-300",
        tone === "muted" && "bg-muted/70 text-muted-foreground border-border",
        tone === "coral" && "bg-rose-50 text-rose-700 border-rose-200",
        tone === "blue" && "bg-sky-50 text-sky-700 border-sky-200",
        tone === "lavender" && "bg-purple-50 text-purple-700 border-purple-200",
        tone === "pink" && "bg-pink-50 text-pink-700 border-pink-200",
        className,
      )}
      {...props}
    />
  );
}
