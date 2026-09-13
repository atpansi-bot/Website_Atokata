import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";
import { searchCategories, searchItems, writeRecentSearch, type SearchCategory } from "@/lib/search";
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
      title: "Pencarian",
      description: "Cari halaman, proyek, profil sosial, minat, game, dan bantuan.",
      path: "/search",
    }),
  component: SearchPage,
});

const labels: Record<SearchCategory | "all", string> = {
  all: "Semua",
  page: "Halaman",
  project: "Proyek",
  social: "Sosial",
  hobby: "Minat",
  game: "Game",
  help: "Bantuan",
  faq: "FAQ",
};

function SearchPage() {
  const initial = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [query, setQuery] = useState(initial.q ?? "");
  const [category, setCategory] = useState<SearchCategory | "all">(initial.category ?? "all");
  const results = useMemo(
    () => searchItems(query, { category, limit: 30 }),
    [query, category],
  );

  // Keep ?q= in the URL so refresh / back does not wipe results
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
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Pencarian" }]} />
      <PageHeader
        eyebrow="Cari"
        title="Indeks situs"
        description="Pencarian berjalan di peramban. Mendukung kecocokan sebagian dan salah ketik ringan."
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
          aria-label="Kata kunci"
        />
        <div className="flex flex-wrap gap-2">
          {(["all", ...searchCategories] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "min-h-10 rounded-full px-3 text-sm",
                category === item ? "bg-primary text-primary-foreground" : "bg-secondary",
              )}
            >
              {labels[item]}
            </button>
          ))}
        </div>
      </form>
      <ul className="mt-8 grid gap-2">
        {query && results.length === 0 ? (
          <li className="rounded-2xl bg-card px-4 py-8 text-sm text-muted-foreground shadow-[var(--shadow-border)]">
            Tidak ada hasil. Coba kata yang lebih pendek.
          </li>
        ) : (
          results.map((item) => (
            <li key={item.id}>
              <Link
                to={item.href}
                onClick={() => query.trim() && writeRecentSearch(query.trim())}
                className="block rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-border)]"
              >
                <p className="text-xs text-muted-foreground">{labels[item.category]}</p>
                <p className="text-foreground">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </Link>
            </li>
          ))
        )}
      </ul>
    </SiteShell>
  );
}
