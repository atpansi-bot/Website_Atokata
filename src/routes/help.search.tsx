import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { searchItems } from "@/lib/search";
import { pageHead } from "@/lib/seo";
import { normalizeHelpQuery, validateHelpSearchParams } from "@/lib/help/search-params";

export const Route = createFileRoute("/help/search")({
  validateSearch: validateHelpSearchParams,
  head: () =>
    pageHead({
      title: "Search Help",
      description: "Search help guides, FAQs, and documentation pages.",
      path: "/help/search",
    }),
  component: HelpSearchPage,
});

function HelpSearchPage() {
  const { lang, t } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/help/search" });
  const [query, setQuery] = useState(search.q ?? "");

  useEffect(() => {
    setQuery(search.q ?? "");
  }, [search.q]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void navigate({
        search: (previous) => ({
          ...previous,
          q: normalizeHelpQuery(query) || undefined,
        }),
        replace: true,
      });
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [navigate, query]);

  const results = useMemo(() => {
    const all = searchItems(query, { limit: 40 });
    return all.filter((item) => item.category === "help" || item.category === "faq");
  }, [query]);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.mainHub, href: "https://atokata.my.id" },
          { label: t.nav.help, to: "/help" },
          { label: t.nav.search },
        ]}
      />
      <PageHeader
        eyebrow={t.nav.help}
        title={resolveLocalized(lang, "Search Help Center", "Cari di Pusat Bantuan")}
      />
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Walkthruism, rankings, privacy…"
        aria-label={t.help.searchButton}
      />
      <ul className="mt-6 grid gap-2">
        {query && results.length === 0 ? (
          <li className="text-sm text-muted-foreground">{t.common.noResults}</li>
        ) : (
          results.map((item) => (
            <li key={item.id}>
              <Link to={item.href} className="block rounded-xl border border-border bg-card px-4 py-3 hover:border-foreground/40 transition-colors">
                <p className="text-foreground">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </Link>
            </li>
          ))
        )}
      </ul>
    </>
  );
}
