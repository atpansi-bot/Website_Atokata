import { Link } from "@tanstack/react-router";

export interface GameCardProps {
  slug: string;
  title: string;
  year?: number | string;
  studio?: string;
  developer?: string;
  publisher?: string;
  rating?: number | null;
  platforms?: string[];
  genres?: string[];
  summary?: string;
  className?: string;
}

/**
 * GameCard component following zero-pill and dense information hierarchy rules.
 * - Clean unboxed text metadata with subtle typographic separators
 * - Direct typography kicker and title link
 * - Dense, legible layout
 */
export function GameCard({
  slug,
  title,
  year,
  studio,
  developer,
  publisher,
  rating,
  platforms = [],
  genres = [],
  summary,
  className = "",
}: GameCardProps) {
  const author = developer || studio || "Independent";

  return (
    <article
      className={`group rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-border)] transition-all hover:border-primary/50 hover:shadow-sm flex flex-col justify-between ${className}`}
    >
      <div>
        {/* Kicker & Rating */}
        <div className="flex items-baseline justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5 font-medium truncate">
            <span>{author}</span>
            {year && (
              <>
                <span aria-hidden="true">·</span>
                <span>{year}</span>
              </>
            )}
          </div>
          {rating != null && (
            <span className="font-mono text-xs font-semibold text-foreground shrink-0 tabular-nums">
              ★ {rating}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="mt-2 font-serif text-xl font-bold tracking-tight text-foreground">
          <Link
            to="/games/$slug"
            params={{ slug }}
            className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-xs"
          >
            {title}
          </Link>
        </h3>

        {/* Summary */}
        {summary && (
          <p className="mt-2 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {summary}
          </p>
        )}
      </div>

      {/* Footer: Platforms and Genres as clean unboxed text */}
      <div className="mt-4 pt-3 border-t border-border/40 text-[11px] text-muted-foreground">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          {genres.slice(0, 3).map((g, i) => (
            <span key={g} className="text-foreground/90 font-medium">
              {g}
              {i < Math.min(genres.length, 3) - 1 && <span aria-hidden="true" className="text-muted-foreground ml-1">/</span>}
            </span>
          ))}
          {platforms.length > 0 && (
            <>
              <span aria-hidden="true" className="text-muted-foreground">·</span>
              <span className="truncate max-w-[180px]">{platforms.slice(0, 2).join(", ")}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
