import { Link } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";
import type { ComponentProps } from "react";

export interface BreadcrumbItem {
  label: string;
  to?: string;
  params?: Record<string, string>;
  search?: Record<string, unknown>;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
  showHomeIcon?: boolean;
}

/**
 * Semantic Breadcrumb component following WCAG standards.
 * - Semantic <nav aria-label="Breadcrumb"> and <ol> list
 * - Current item marked with aria-current="page"
 * - Clean typographic separators
 */
export function Breadcrumb({ items, className = "", showHomeIcon = false }: BreadcrumbProps) {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`text-xs text-muted-foreground ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5 list-none p-0 m-0">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" aria-hidden="true" />
              )}
              {isLast || !item.to ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "font-medium text-foreground truncate max-w-[240px] sm:max-w-none" : "text-muted-foreground"}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to as any}
                  params={item.params as any}
                  search={item.search as any}
                  className="flex items-center gap-1 hover:text-foreground transition-colors hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-xs"
                >
                  {index === 0 && showHomeIcon && <Home className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{item.label}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
