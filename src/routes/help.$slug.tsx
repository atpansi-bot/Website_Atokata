import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { getHelpArticle, helpCategories, localizeHelpArticle, localizeHelpCategory } from "@/data/help";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/$slug")({
  loader: ({ params }) => {
    const article = getHelpArticle(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.article.titleEn ?? "Help",
      description: loaderData?.article.summaryEn ?? "",
      path: `/help/${loaderData?.article.slug ?? ""}`,
    }),
  component: HelpArticlePage,
});

function HelpArticlePage() {
  const { article: rawArticle } = Route.useLoaderData();
  const { lang, t } = useI18n();
  const article = localizeHelpArticle(rawArticle, lang);
  const rawCategory = helpCategories.find((item) => item.id === article.category);
  const category = rawCategory ? localizeHelpCategory(rawCategory, lang) : undefined;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.mainHub, href: "https://atokata.my.id" },
          { label: t.nav.help, to: "/help" },
          { label: article.displayTitle },
        ]}
      />
      <PageHeader
        eyebrow={category?.displayName ?? t.nav.help}
        title={article.displayTitle}
        description={article.displaySummary}
      />
      <article className="max-w-prose space-y-4 text-sm leading-relaxed text-muted-foreground">
        {article.displayBody.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>
      <p className="mt-8 font-mono text-xs">
        <Link to="/help/faq" className="text-primary hover:underline">
          ← {t.nav.faq}
        </Link>
      </p>
    </>
  );
}
