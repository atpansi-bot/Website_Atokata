import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search as SearchIcon, X, History, ArrowRight, Loader2 } from "lucide-react";
import { searchItems, readRecentSearches, writeRecentSearch, clearRecentSearches, type SearchHit } from "@/lib/search";

export interface SearchBoxProps {
  placeholder?: string;
  onSelect?: (hit: SearchHit) => void;
  className?: string;
  autoFocus?: boolean;
}

/**
 * Highlights matches of query terms in the text string.
 */
function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query || !query.trim()) return <>{text}</>;

  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (terms.length === 0) return <>{text}</>;

  const regex = new RegExp(`(${terms.join("|")})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-primary/20 text-primary font-bold px-0.5 rounded-xs">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function SearchBox({
  placeholder = "Search games, characters, weapons, bosses, or guides...",
  onSelect,
  className = "",
  autoFocus = false,
}: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Load recent searches on mount
  useEffect(() => {
    setRecentSearches(readRecentSearches());
  }, []);

  // Debounced search with loading indicator
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      const hits = searchItems(query, { limit: 12 });
      setResults(hits);
      setSelectedIndex(0);
      setLoading(false);
    }, 80);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectHit = (hit: SearchHit) => {
    writeRecentSearch(query.trim() || hit.title);
    setRecentSearches(readRecentSearches());
    setIsOpen(false);

    if (onSelect) {
      onSelect(hit);
    } else if (hit.href) {
      if (hit.href.startsWith("http")) {
        window.location.href = hit.href;
      } else {
        void navigate({ to: hit.href as any });
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      const maxIdx = results.length > 0 ? results.length - 1 : recentSearches.length - 1;
      setSelectedIndex((prev) => (prev < maxIdx ? prev + 1 : 0));
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      const maxIdx = results.length > 0 ? results.length - 1 : recentSearches.length - 1;
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : maxIdx));
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (results.length > 0 && results[selectedIndex]) {
        handleSelectHit(results[selectedIndex]!);
      } else if (!query.trim() && recentSearches[selectedIndex]) {
        const term = recentSearches[selectedIndex]!;
        setQuery(term);
      }
    }
  };

  const handleClearRecent = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearRecentSearches();
    setRecentSearches([]);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Search Input Bar */}
      <div className="relative flex items-center">
        <label htmlFor="instant-search-input" className="sr-only">
          Search catalog
        </label>
        <SearchIcon
          className="absolute left-3.5 h-4 w-4 text-muted-foreground pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id="instant-search-input"
          type="search"
          autoFocus={autoFocus}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls="instant-search-results"
          className="min-h-[44px] w-full rounded-2xl border border-border/80 bg-background pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground shadow-xs transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />

        {/* Clear or loading indicator */}
        <div className="absolute right-3 flex items-center gap-1">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden="true" />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults([]);
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Floating Results Popover */}
      {isOpen && (
        <div
          id="instant-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-full mt-2 z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-border/80 bg-card p-2 shadow-2xl backdrop-blur-md animate-in fade-in-0 zoom-in-98 duration-150"
        >
          {/* 1. If user typed query and has results */}
          {query.trim() && results.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex justify-between items-center">
                <span>Search Results ({results.length})</span>
                <span className="font-mono text-[10px] text-muted-foreground">↑↓ navigate · ↵ open</span>
              </div>
              {results.map((hit, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={hit.id}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectHit(hit)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex w-full items-start justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                      isSelected ? "bg-secondary text-primary font-medium" : "text-foreground hover:bg-secondary/60"
                    }`}
                  >
                    <div className="flex-1 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">
                          <HighlightedText text={hit.title} query={query} />
                        </span>
                        <span className="rounded-sm bg-muted px-1.5 py-0.2 font-mono text-[10px] text-muted-foreground uppercase">
                          {hit.category}
                        </span>
                      </div>
                      {hit.description && (
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                          <HighlightedText text={hit.description} query={query} />
                        </p>
                      )}
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}

          {/* 2. Empty state when search yields no hits */}
          {query.trim() && !loading && results.length === 0 && (
            <div className="p-6 text-center text-xs text-muted-foreground">
              Nothing matched &ldquo;<strong className="text-foreground">{query}</strong>&rdquo;.
              <div className="mt-1 text-[11px]">Try another keyword or check spelling.</div>
            </div>
          )}

          {/* 3. Recent searches (when query is empty) */}
          {!query.trim() && recentSearches.length > 0 && (
            <div>
              <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5" />
                  <span>Recent Searches (Local)</span>
                </span>
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="text-primary hover:underline font-normal text-[11px]"
                >
                  Clear
                </button>
              </div>
              <ul className="mt-1 space-y-0.5">
                {recentSearches.map((term, idx) => (
                  <li key={term}>
                    <button
                      type="button"
                      onClick={() => setQuery(term)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs text-foreground hover:bg-secondary transition-colors"
                    >
                      <span>{term}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 4. Default helper hint if nothing typed and no recents */}
          {!query.trim() && recentSearches.length === 0 && (
            <div className="p-4 text-center text-xs text-muted-foreground">
              Type a game title, character, weapon, or guide topic.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
