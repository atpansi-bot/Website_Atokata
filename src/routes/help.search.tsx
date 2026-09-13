import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";
import { searchItems } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/search")({
  head: () =>
    pageHead({
      title: "Cari bantuan",
      description: "Cari artikel, FAQ, dan halaman pusat bantuan.",
      path: "/help/search",
    }),
  component: HelpSearchPage,
});

function HelpSearchPage() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const all = searchItems(query, { limit: 40 });
    return all.filter((item) => item.category === "help" || item.category === "faq");
  }, [query]);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Hub Atokata", href: "https://atokata.my.id" },
          { label: "Bantuan", to: "/help" },
          { label: "Cari" },
        ]}
      />
      <PageHeader eyebrow="Bantuan" title="Cari di pusat bantuan" />
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Walkthruism, ranking, privasi…"
        aria-label="Cari bantuan"
      />
      <ul className="mt-6 grid gap-2">
        {query && results.length === 0 ? (
          <li className="text-sm text-muted-foreground">Tidak ada artikel yang cocok.</li>
        ) : (
          results.map((item) => (
            <li key={item.id}>
              <Link to={item.href} className="block rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-border)]">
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
