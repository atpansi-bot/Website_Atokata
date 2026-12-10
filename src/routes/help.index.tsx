import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { helpArticles, helpCategories, localizeHelpArticle, localizeHelpCategory } from "@/data/help";
import { pageHead } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/help/")({
  head: () =>
    pageHead({
      title: "Help Center",
      description: "Simple guides, troubleshooting, service status, and direct contact for Atokata.",
      path: "/help",
    }),
  component: HelpHome,
});

function HelpHome() {
  const { lang, t } = useI18n();

  return (
    <>
      <Breadcrumbs items={[{ label: t.nav.mainHub, href: "https://atokata.my.id" }, { label: t.nav.help }]} />
      <PageHeader
        eyebrow={t.help.subtitle}
        title={t.help.title}
        description={t.help.desc}
        actions={
          <Link
            to="/help/status"
            className="inline-flex min-h-9 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {t.help.statusButton} ↗
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2.5">
        <Link
          to="/help/faq"
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          {t.help.faqButton}
        </Link>
        <Link
          to="/help/search"
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
        >
          {t.help.searchButton}
        </Link>
        <Link
          to="/help/troubleshooting"
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
        >
          {t.help.troubleshootButton}
        </Link>
        <Link
          to="/help/contact"
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
        >
          {t.help.contactButton}
        </Link>
        <Link
          to="/help/status"
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
        >
          {t.help.statusButton}
        </Link>
        <Link
          to="/help/projects"
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
        >
          {t.help.projectsButton}
        </Link>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {helpCategories.map((rawCategory) => {
          const category = localizeHelpCategory(rawCategory, lang);
          const articles = helpArticles
            .filter((article) => article.category === category.id)
            .map((article) => localizeHelpArticle(article, lang));
          return (
            <section
              key={category.id}
              className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <div className="flex items-baseline justify-between border-b border-border/80 pb-3">
                <h2 className="text-lg font-bold text-foreground">{category.displayName}</h2>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {articles.length} {t.help.articlesUnit}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {category.displayDescription}
              </p>
              <ul className="mt-4 divide-y divide-border/60 text-xs">
                {articles.map((article) => (
                  <li key={article.slug}>
                    <Link
                      to="/help/$slug"
                      params={{ slug: article.slug }}
                      className="flex items-center justify-between py-2.5 font-medium text-foreground hover:text-primary transition-colors"
                    >
                      <span>{article.displayTitle}</span>
                      <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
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
