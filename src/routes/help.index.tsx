import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { helpArticles, helpCategories } from "@/data/help";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/")({
  head: () =>
    pageHead({
      title: "Pusat Bantuan",
      description: "FAQ, pemecahan masalah, status sistem, dan kontak dukungan Atokata.",
      path: "/help",
    }),
  component: HelpHome,
});

function HelpHome() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Hub Atokata", href: "https://atokata.my.id" }, { label: "Bantuan" }]} />
      <PageHeader
        eyebrow="Help Center"
        title="Bantuan Atokata"
        description="Dokumentasi untuk situs ini, proyeknya, dan cara menghubungi dukungan."
      />
      <div className="flex flex-wrap gap-2">
        <Link to="/help/faq" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
          FAQ
        </Link>
        <Link to="/help/search" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Cari
        </Link>
        <Link to="/help/troubleshooting" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Pemecahan masalah
        </Link>
        <Link to="/help/contact" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Kontak
        </Link>
        <Link to="/help/status" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Status
        </Link>
        <Link to="/help/projects" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Proyek
        </Link>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {helpCategories.map((category) => {
          const articles = helpArticles.filter((article) => article.category === category.id);
          return (
            <section key={category.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <h2 className="font-serif text-2xl">{category.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {articles.map((article) => (
                  <li key={article.slug}>
                    <Link to="/help/$slug" params={{ slug: article.slug }} className="hover:underline">
                      {article.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
