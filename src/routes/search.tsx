import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";
import { searchCategories, searchItems, writeRecentSearch, type SearchCategory } from "@/lib/search";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.enum(["all", ...searchCategories]).optional(),
});

export const Route = createFileRoute("/search")({
  validateSearch: searchSchema,
  head: () =>
    pageHead({
      title: "Search",
      description: "Search across pages, projects, social profiles, hobbies, games, and help notes.",
      path: "/search",
    }),
  component: SearchPage,
});

function SearchPage() {
  const initial = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { t } = useI18n();
  const [query, setQuery] = useState(initial.q ?? "");
  const [category, setCategory] = useState<SearchCategory | "all">(initial.category ?? "all");
  const results = useMemo(
    () => searchItems(query, { category, limit: 30 }),
    [query, category],
  );

  const labels: Record<SearchCategory | "all", string> = {
    all: t.common.all,
    page: t.common.page,
    project: t.common.project,
    social: t.nav.social,
    hobby: t.nav.hobbies,
    game: t.nav.games,
    help: t.nav.help,
    faq: t.nav.faq,
  };

  useEffect(() => {
    const q = query.trim();
    void navigate({
      search: (prev) => ({
        ...prev,
        q: q || undefined,
        category: category === "all" ? undefined : category,
      }),
      replace: true,
    });
  }, [query, category, navigate]);

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.search }]} />
      <PageHeader
        eyebrow={t.common.searchPrompt}
        title={t.common.searchPrompt}
        description={t.common.searchPlaceholder}
      />
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim()) writeRecentSearch(query.trim());
        }}
      >
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="GitHub, Elden Ring, Walkthruism, Botforge…"
          aria-label={t.common.searchPrompt}
        />
        <div className="flex flex-wrap gap-2">
          {(["all", ...searchCategories] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "min-h-10 rounded-lg border px-3 text-xs font-medium transition-colors",
                category === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {labels[item]}
            </button>
          ))}
        </div>
      </form>
      <ul className="mt-8 grid gap-2">
        {query && results.length === 0 ? (
          <li className="rounded-xl border border-border bg-card px-4 py-8 text-sm text-muted-foreground">
            {t.common.noResults}
          </li>
        ) : (
          results.map((item) => (
            <li key={item.id}>
              <Link
                to={item.href}
                onClick={() => query.trim() && writeRecentSearch(query.trim())}
                className="block rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/50"
              >
                <p className="font-mono text-[11px] text-muted-foreground">{labels[item.category]}</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{item.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
              </Link>
            </li>
          ))
        )}
      </ul>
    </SiteShell>
  );
}
