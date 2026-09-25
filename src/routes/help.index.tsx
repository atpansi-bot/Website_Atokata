import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { helpArticles, helpCategories } from "@/data/help";
import { pageHead } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/help/")({
  head: () =>
    pageHead({
      title: "Help Center – Atokata",
      description: "Simple guides, troubleshooting, system status, and contact for Atokata projects.",
      path: "/help",
    }),
  component: HelpHome,
});

function HelpHome() {
  const { t } = useI18n();

  return (
    <>
      <Breadcrumbs items={[{ label: t.nav.mainHub, href: "https://atokata.my.id" }, { label: t.nav.help }]} />

      {/* Help Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-border/90 bg-card p-6 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-950/40 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
            {t.help.title}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <span className="size-2 rounded-full bg-emerald-500" />
            {t.help.allSystemsNormal}
          </span>
        </div>

        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-foreground sm:text-5xl">
              {t.help.title}
            </h1>
            <p className="mt-2 text-sm font-semibold text-sky-600 dark:text-sky-400">
              {t.help.subtitle}
            </p>
            <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted-foreground">
              {t.help.desc}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2 justify-center">
        <Link
          to="/help/faq"
          className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-90 active:scale-95"
        >
          {t.help.faqButton}
        </Link>
        <Link
          to="/help/search"
          className="rounded-full border border-border bg-card px-5 py-2 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary active:scale-95"
        >
          {t.help.searchButton}
        </Link>
        <Link
          to="/help/troubleshooting"
          className="rounded-full border border-border bg-card px-5 py-2 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary active:scale-95"
        >
          {t.help.troubleshootButton}
        </Link>
        <Link
          to="/help/contact"
          className="rounded-full border border-border bg-card px-5 py-2 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary active:scale-95"
        >
          {t.help.contactButton}
        </Link>
        <Link
          to="/help/status"
          className="rounded-full border border-border bg-card px-5 py-2 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary active:scale-95"
        >
          {t.help.statusButton}
        </Link>
        <Link
          to="/help/projects"
          className="rounded-full border border-border bg-card px-5 py-2 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary active:scale-95"
        >
          {t.help.projectsButton}
        </Link>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {helpCategories.map((category) => {
          const articles = helpArticles.filter((article) => article.category === category.id);
          return (
            <section
              key={category.id}
              className="rounded-3xl border-2 border-border/80 bg-card p-6 shadow-xs transition-all hover:border-primary/50 hover:shadow-md"
            >
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <h2 className="text-lg font-bold text-foreground">{category.name}</h2>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {articles.length} guides
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{category.description}</p>
              <ul className="mt-4 space-y-2 text-xs font-semibold">
                {articles.map((article) => (
                  <li key={article.slug}>
                    <Link
                      to="/help/$slug"
                      params={{ slug: article.slug }}
                      className="flex items-center justify-between rounded-xl border border-border/70 bg-background/60 p-3 shadow-2xs hover:border-primary/60 hover:text-primary transition-colors"
                    >
                      <span>{article.title}</span>
                      <span className="text-primary font-bold">{t.common.readMore} ↗</span>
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
