import { useMemo, useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { getSearchDocuments, getSearchMeta, loadDocumentsForMode, type SearchDocument } from "@/lib/walkthruism/search/global-search";
import {
  filterGamesWithContentMode,
  listPresets,
  getPreset,
  searchToCriteria,
  criteriaToSearch,
  SORT_OPTIONS,
  normalizeSortMode,
  formatGamesFound,
  criteriaToChips,
  removeChipFromCriteria,
  clearAllCriteria,
  type FilterCriteria,
  type FilterableGame,
  type FilterSearchParams,
  type SortMode,
  type ActiveFilterChip,
} from "@/lib/walkthruism/filter";
import businessModels from "@/data/walkthruism/taxonomy/business-models.json";
import { ContentModeControl } from "@/components/walkthruism/content-mode-control";
import { AdvancedQueryBuilder } from "@/components/walkthruism/advanced-query-builder";
import {
  type ContentMode,
  getEffectiveMode,
  resolveGameVisibility,
} from "@/lib/walkthruism/content-mode";
import { usePagination } from "@/lib/pagination";
import { PaginationBar } from "@/components/common/pagination-bar";

type Props = {
  genres: { id: string; name: string }[];
  platforms: { id: string; name: string }[];
  initialSearch?: FilterSearchParams;
};

function toFilterable(d: Partial<SearchDocument> & Record<string, any>): FilterableGame {
  const devs = Array.isArray(d.developers)
    ? d.developers
    : d.developer
      ? [String(d.developer)]
      : [];
  const pubs = Array.isArray(d.publishers)
    ? d.publishers
    : d.publisher
      ? [String(d.publisher)]
      : [];
  const genres = Array.isArray(d.genres) ? d.genres : [];
  const platforms = Array.isArray(d.platforms) ? d.platforms : [];
  const tags = Array.isArray(d.tags) ? d.tags : [];
  const studios = Array.isArray(d.studios) ? d.studios : [];
  const engines = Array.isArray(d.engines) ? d.engines : [];
  const languages = Array.isArray(d.languages) ? d.languages : [];
  const regions = Array.isArray(d.regions) ? d.regions : [];
  const alt = Array.isArray(d.alternativeTitles) ? d.alternativeTitles : [];

  return {
    id: d.id || d.slug || "",
    slug: d.slug || "",
    title: d.title || "",
    alternativeTitles: alt,
    developers: devs,
    publishers: pubs,
    studios,
    engines,
    genres,
    tags,
    platforms,
    languages,
    regions,
    description: d.description || d.summary || "",
    releaseYear: d.releaseYear ?? (d.year != null ? Number(d.year) : null),
    status: d.status || "released",
    ratingScore: d.ratingScore ?? (d.rating?.score ?? d.metacritic ?? null),
    ratingScale: 100,
    ratingSource: (d.ratingScore != null || d.metacritic != null) ? "Metacritic" : undefined,
    haystack: d.haystack || "",
    contentVisibility:
      d.contentVisibility ||
      resolveGameVisibility({
        contentDescriptors: tags,
      }),
  };
}

function parseList(s: string): string[] {
  return s
    .split(/[,|]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

const inputClass = "h-10 w-full rounded-md bg-secondary px-3 text-sm";

export function GlobalGameSearch({ genres, platforms, initialSearch = {} }: Props) {
  const navigate = useNavigate();
  const meta = getSearchMeta();
  /* docs loaded below after contentMode */
  const [docs, setDocs] = useState<SearchDocument[]>(() => getSearchDocuments());
  const presets = listPresets();

  const initial = useMemo(() => searchToCriteria(initialSearch), [initialSearch]);

  const [search, setSearch] = useState(initial.search ?? "");
  const [title, setTitle] = useState(initial.title ?? "");
  const [developer, setDeveloper] = useState(initial.developer ?? "");
  const [publisher, setPublisher] = useState(initial.publisher ?? "");
  const [studio, setStudio] = useState(initial.studio ?? "");
  const [engine, setEngine] = useState(initial.engine ?? "");
  const [platform, setPlatform] = useState(initial.platform ?? "");
  const [includeGenres, setIncludeGenres] = useState((initial.includeGenres || []).join(", "));
  const [genreMode, setGenreMode] = useState<"and" | "or">(initial.genreMode ?? "or");
  const [includeTags, setIncludeTags] = useState((initial.includeTags || []).join(", "));
  const [tagMode, setTagMode] = useState<"and" | "or">(initial.tagMode ?? "and");
  const [exclude, setExclude] = useState((initial.exclude || []).join(", "));
  const [yearMin, setYearMin] = useState(
    initial.releaseYearMin != null ? String(initial.releaseYearMin) : "",
  );
  const [yearMax, setYearMax] = useState(
    initial.releaseYearMax != null ? String(initial.releaseYearMax) : "",
  );
  const [status, setStatus] = useState(initial.status?.[0] ?? "");
  const [ratingMin, setRatingMin] = useState(
    initial.ratingMin != null ? String(initial.ratingMin) : "",
  );
  const [ratingMax, setRatingMax] = useState(
    initial.ratingMax != null ? String(initial.ratingMax) : "",
  );
  const [business, setBusiness] = useState(initial.businessModels?.[0] ?? "");
  const [sort, setSort] = useState<SortMode>(normalizeSortMode(initial.sort));
  const [activePreset, setActivePreset] = useState<string | null>(initial.preset ?? null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const [contentMode, setContentMode] = useState<ContentMode>("safe");

  useEffect(() => {
    setContentMode(getEffectiveMode());
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadDocumentsForMode(contentMode).then((list) => {
      if (!cancelled) setDocs(list);
    });
    return () => {
      cancelled = true;
    };
  }, [contentMode]);

  const all = useMemo(() => docs.map(toFilterable), [docs]);

  const applyCriteriaToState = useCallback((c: FilterCriteria) => {
    setSearch(c.search ?? "");
    setTitle(c.title ?? "");
    setDeveloper(c.developer ?? "");
    setPublisher(c.publisher ?? "");
    setStudio(c.studio ?? "");
    setEngine(c.engine ?? "");
    setPlatform(c.platform ?? "");
    setIncludeGenres((c.includeGenres || []).join(", "));
    setGenreMode(c.genreMode ?? "or");
    setIncludeTags((c.includeTags || []).join(", "));
    setTagMode(c.tagMode ?? "and");
    setExclude((c.exclude || []).join(", "));
    setYearMin(c.releaseYearMin != null ? String(c.releaseYearMin) : "");
    setYearMax(c.releaseYearMax != null ? String(c.releaseYearMax) : "");
    setStatus(c.status?.[0] ?? "");
    setRatingMin(c.ratingMin != null ? String(c.ratingMin) : "");
    setRatingMax(c.ratingMax != null ? String(c.ratingMax) : "");
    setBusiness(c.businessModels?.[0] ?? "");
    setSort(normalizeSortMode(c.sort));
    setActivePreset(c.preset ?? null);
  }, []);

  const buildCriteria = useCallback((): FilterCriteria => {
    const base: FilterCriteria = {
      search: search || undefined,
      title: title || undefined,
      developer: developer || undefined,
      publisher: publisher || undefined,
      studio: studio || undefined,
      engine: engine || undefined,
      platform: platform || undefined,
      includeGenres: parseList(includeGenres),
      genreMode,
      includeTags: parseList(includeTags),
      tagMode,
      exclude: parseList(exclude),
      releaseYearMin: yearMin ? Number(yearMin) : undefined,
      releaseYearMax: yearMax ? Number(yearMax) : undefined,
      status: status ? ([status] as FilterCriteria["status"]) : undefined,
      ratingMin: ratingMin ? Number(ratingMin) : undefined,
      ratingMax: ratingMax ? Number(ratingMax) : undefined,
      ratingScale: ratingMin || ratingMax ? 100 : undefined,
      businessModels: business ? [business] : undefined,
      sort,
      preset: activePreset || undefined,
    };
    if (activePreset) {
      const p = getPreset(activePreset);
      if (p) return { ...base, ...p.criteria, preset: activePreset };
    }
    return base;
  }, [
    search,
    title,
    developer,
    publisher,
    studio,
    engine,
    platform,
    includeGenres,
    genreMode,
    includeTags,
    tagMode,
    exclude,
    yearMin,
    yearMax,
    status,
    ratingMin,
    ratingMax,
    business,
    sort,
    activePreset,
  ]);

  const criteria = useMemo(() => buildCriteria(), [buildCriteria]);
  // Content mode applied in data/query layer — not CSS hiding
  const results = useMemo(
    () => filterGamesWithContentMode(all, criteria, contentMode),
    [all, criteria, contentMode],
  );
  const chips = useMemo(() => criteriaToChips(criteria), [criteria]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      // Update search only — keep current path (/games or /walkthruism/games)
      void navigate({
        search: criteriaToSearch(criteria) as never,
        replace: true,
      });
    }, 200);
    return () => window.clearTimeout(t);
  }, [criteria, navigate]);

  function onRemoveChip(chip: ActiveFilterChip) {
    applyCriteriaToState(removeChipFromCriteria(criteria, chip));
  }

  function onClearAll() {
    applyCriteriaToState(clearAllCriteria());
  }

  const filterForm = (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => {
          const on = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              title={p.description}
              onClick={() => setActivePreset(on ? null : p.id)}
              className={
                on
                  ? "rounded-lg border border-foreground bg-foreground px-3 py-1.5 text-xs font-medium text-background"
                  : "rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
              }
              aria-pressed={on}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <label className="block text-xs text-muted-foreground">
        Search
        <input
          className={`${inputClass} mt-1`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Title, studio, genre…"
          type="search"
        />
      </label>

      <label className="block text-xs text-muted-foreground">
        Platform
        <select className={`${inputClass} mt-1`} value={platform} onChange={(e) => setPlatform(e.target.value)}>
          <option value="">All</option>
          {platforms.map((p) => (
            <option key={p.id} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-[1fr_auto] gap-2">
        <label className="block text-xs text-muted-foreground">
          Genre (OR default)
          <input
            className={`${inputClass} mt-1`}
            value={includeGenres}
            onChange={(e) => setIncludeGenres(e.target.value)}
            placeholder="rpg, action"
            list="genre-list"
          />
        </label>
        <label className="block text-xs text-muted-foreground">
          Mode
          <select
            className={`${inputClass} mt-1`}
            value={genreMode}
            onChange={(e) => setGenreMode(e.target.value as "and" | "or")}
          >
            <option value="or">OR</option>
            <option value="and">AND</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-2">
        <label className="block text-xs text-muted-foreground">
          Tags (AND default)
          <input
            className={`${inputClass} mt-1`}
            value={includeTags}
            onChange={(e) => setIncludeTags(e.target.value)}
            placeholder="open-world, exploration"
          />
        </label>
        <label className="block text-xs text-muted-foreground">
          Mode
          <select
            className={`${inputClass} mt-1`}
            value={tagMode}
            onChange={(e) => setTagMode(e.target.value as "and" | "or")}
          >
            <option value="and">AND</option>
            <option value="or">OR</option>
          </select>
        </label>
      </div>

      <label className="block text-xs text-muted-foreground">
        Exclude (NOT)
        <input
          className={`${inputClass} mt-1`}
          value={exclude}
          onChange={(e) => setExclude(e.target.value)}
          placeholder="horror, gacha"
        />
      </label>

      <datalist id="genre-list">
        {genres.map((g) => (
          <option key={g.id} value={g.name} />
        ))}
      </datalist>

      
      <AdvancedQueryBuilder
        genres={genres}
        platforms={platforms}
        onApply={(c) => {
          setSearch(c.search ?? "");
          setTitle(c.title ?? "");
          setDeveloper(c.developer ?? "");
          setPublisher(c.publisher ?? "");
          setStudio(c.studio ?? "");
          setEngine(c.engine ?? "");
          setPlatform(c.platform ?? "");
          setIncludeGenres((c.includeGenres || []).join(", "));
          setGenreMode(c.genreMode ?? "and");
          setIncludeTags((c.includeTags || []).join(", "));
          setTagMode(c.tagMode ?? "and");
          setExclude((c.exclude || []).join(", "));
          setYearMin(c.releaseYearMin != null ? String(c.releaseYearMin) : "");
          setYearMax(c.releaseYearMax != null ? String(c.releaseYearMax) : "");
          setStatus(c.status?.[0] ?? "");
          setRatingMin(c.ratingMin != null ? String(c.ratingMin <= 100 && c.ratingMin > 10 ? c.ratingMin / 10 : c.ratingMin) : "");
          setRatingMax(c.ratingMax != null ? String(c.ratingMax <= 100 && c.ratingMax > 10 ? c.ratingMax / 10 : c.ratingMax) : "");
          setBusiness((c.businessModels || []).join(", "));
        }}
      />

      <details className="rounded-xl border border-border p-3">
        <summary className="cursor-pointer text-sm text-muted-foreground">Advanced filters</summary>
        <div className="mt-3 grid gap-2">
          <input className={inputClass} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input
            className={inputClass}
            placeholder="Developer"
            value={developer}
            onChange={(e) => setDeveloper(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Publisher"
            value={publisher}
            onChange={(e) => setPublisher(e.target.value)}
          />
          <input className={inputClass} placeholder="Studio" value={studio} onChange={(e) => setStudio(e.target.value)} />
          <input className={inputClass} placeholder="Engine" value={engine} onChange={(e) => setEngine(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <input
              className={inputClass}
              placeholder="Year min"
              value={yearMin}
              onChange={(e) => setYearMin(e.target.value)}
              inputMode="numeric"
            />
            <input
              className={inputClass}
              placeholder="Year max"
              value={yearMax}
              onChange={(e) => setYearMax(e.target.value)}
              inputMode="numeric"
            />
          </div>
          <select
            className={inputClass}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by game status"
          >
            <option value="">Status</option>
            <option value="released">Released</option>
            <option value="early-access">Early access</option>
            <option value="upcoming">Upcoming</option>
            <option value="discontinued">Discontinued</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              className={inputClass}
              placeholder="Rating min"
              value={ratingMin}
              onChange={(e) => setRatingMin(e.target.value)}
              inputMode="numeric"
            />
            <input
              className={inputClass}
              placeholder="Rating max"
              value={ratingMax}
              onChange={(e) => setRatingMax(e.target.value)}
              inputMode="numeric"
            />
          </div>
          <select
            className={inputClass}
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            aria-label="Filter by business model"
          >
            <option value="">Business model</option>
            {(businessModels as { id: string; name: string }[]).map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </details>

      {/* Desktop sort in sidebar */}
      <label className="hidden text-xs text-muted-foreground lg:block">
        Sort
        <select
          className={`${inputClass} mt-1`}
          value={sort}
          onChange={(e) => setSort(normalizeSortMode(e.target.value))}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );

  const chipBar = (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => onRemoveChip(chip)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs hover:bg-secondary"
          aria-label={`Remove filter ${chip.label}`}
        >
          <span>{chip.label}</span>
          <span aria-hidden className="text-muted-foreground">
            ×
          </span>
        </button>
      ))}
      {chips.length > 0 ? (
        <button
          type="button"
          onClick={onClearAll}
          className="rounded-lg px-2.5 py-1 text-xs text-muted-foreground underline hover:text-foreground"
        >
          Clear All
        </button>
      ) : null}
    </div>
  );

  const pagination = usePagination(results, 24);

  const resultsList = (
    <div className="space-y-6">
      <ul className="space-y-3">
        {pagination.paginatedItems.map((game) => (
          <li key={game.id} className="rounded-xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link
                to="/walkthruism/games/$slug"
                params={{ slug: game.slug }}
                className="text-xl font-bold tracking-tight text-foreground hover:underline"
              >
                {game.title}
              </Link>
              <span className="text-sm tabular-nums text-muted-foreground">
                {game.releaseYear ?? "—"}
                {game.ratingScore != null ? ` · ${game.ratingScore}` : ""}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {[...(game.developers || []), ...(game.publishers || [])].filter(Boolean).join(" · ") || "—"}
            </p>
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{game.description}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {[...(game.genres || []).slice(0, 5), ...(game.platforms || []).slice(0, 3)].join(" · ")}
            </p>
          </li>
        ))}
      </ul>
      <PaginationBar pagination={pagination} />
    </div>
  );

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        {meta.documentCount} titles indexed · {new Date(meta.generatedAt).toLocaleString("en-US")}
      </p>

      <div className="mt-4">
        <ContentModeControl onModeChange={setContentMode} />
      </div>

      {/* Mobile toolbar */}
      <div className="mt-4 flex gap-2 lg:hidden">
        <button
          type="button"
          className="h-10 flex-1 rounded-md bg-secondary text-sm"
          onClick={() => setDrawerOpen(true)}
        >
          Filters{chips.length ? ` (${chips.length})` : ""}
        </button>
        <button
          type="button"
          className="h-10 flex-1 rounded-md bg-secondary text-sm"
          onClick={() => setSortSheetOpen(true)}
        >
          Sort
        </button>
      </div>

      {/* Active chips — both breakpoints */}
      <div className="mt-4">{chipBar}</div>

      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite" data-testid="filter-count">
        {formatGamesFound(results.length)}
        <span className="text-muted-foreground">
          {" "}
          · of {new Intl.NumberFormat("en-US").format(all.length)} indexed
        </span>
      </p>

      {/* Desktop: sidebar + results */}
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(240px,280px)_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-4 rounded-xl border border-border bg-card p-4">{filterForm}</div>
        </aside>
        <div>
          {results.length === 0 ? (
            <p className="text-sm text-muted-foreground">No titles match this filter combination.</p>
          ) : (
            resultsList
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close filters"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col bg-background shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="font-medium">Filters</p>
              <button type="button" className="text-sm text-muted-foreground" onClick={() => setDrawerOpen(false)}>
                Done
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filterForm}</div>
            <div className="border-t border-border p-4">
              <button
                type="button"
                className="h-11 w-full rounded-md bg-primary text-sm text-primary-foreground"
                onClick={() => setDrawerOpen(false)}
              >
                Show {formatGamesFound(results.length)}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile sort sheet */}
      {sortSheetOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Sort">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close sort"
            onClick={() => setSortSheetOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-background p-4 shadow-xl">
            <p className="mb-3 font-medium">Sort</p>
            <ul className="max-h-[50vh] space-y-1 overflow-y-auto">
              {SORT_OPTIONS.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    className={
                      sort === o.id
                        ? "w-full rounded-md bg-secondary px-3 py-2.5 text-left text-sm"
                        : "w-full rounded-md px-3 py-2.5 text-left text-sm text-muted-foreground"
                    }
                    onClick={() => {
                      setSort(o.id);
                      setSortSheetOpen(false);
                    }}
                  >
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
