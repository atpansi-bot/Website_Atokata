import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import {
  getHelpArticle,
  helpArticles,
  helpCategories,
  localizeHelpArticle,
  localizeHelpCategory,
} from "@/data/help";
import { getRelatedHelpArticles } from "@/lib/help/article-meta";
import { buildArticleOutline, estimateReadingTime } from "@/lib/help/article-meta";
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
  const isId = lang === "id";
  const article = localizeHelpArticle(rawArticle, lang);
  const rawCategory = helpCategories.find((item) => item.id === article.category);
  const category = rawCategory ? localizeHelpCategory(rawCategory, lang) : undefined;
  const outline = buildArticleOutline(article.displayBody);
  const readingTime = estimateReadingTime(article.displayBody);
  const relatedArticles = getRelatedHelpArticles(helpArticles, article).map((item) =>
    localizeHelpArticle(item, lang),
  );
  const reportMessage = isId
    ? `Saya menemukan informasi yang perlu diperiksa pada artikel "${article.displayTitle}".\n\nURL: https://help.atokata.my.id/help/${article.slug}\n\nBagian yang perlu ditinjau:\n\nSumber atau konteks tambahan (opsional):`
    : `I found information that may need correction in "${article.displayTitle}".\n\nURL: https://help.atokata.my.id/help/${article.slug}\n\nWhat should be reviewed:\n\nReference or additional context (optional):`;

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

      <p className="-mt-5 mb-6 font-mono text-xs text-muted-foreground">
        {isId
          ? `${readingTime} menit baca · ${article.displayBody.length} bagian`
          : `${readingTime} min read · ${article.displayBody.length} sections`}
      </p>

      {outline.length > 0 ? (
        <nav
          aria-label={isId ? "Daftar isi artikel" : "Article contents"}
          className="mb-8 max-w-prose rounded-lg border border-border bg-card/60 p-4"
        >
          <h2 className="text-sm font-semibold text-foreground">
            {isId ? "Di halaman ini" : "On this page"}
          </h2>
          <ol className="mt-3 grid gap-2 text-sm">
            {outline.map((item, index) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="text-primary underline-offset-4 hover:underline">
                  <span className="mr-2 font-mono text-xs text-muted-foreground">{index + 1}.</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      <article className="max-w-prose space-y-4 text-sm leading-relaxed text-muted-foreground">
        {article.displayBody.map((paragraph, index) => (
          <p
            key={`${article.slug}-section-${index + 1}`}
            id={outline[index]?.id ?? `help-section-${index + 1}`}
            className="scroll-mt-24"
          >
            {paragraph}
          </p>
        ))}
      </article>

      {relatedArticles.length > 0 ? (
        <section className="mt-10 max-w-prose border-t border-border pt-6" aria-labelledby="related-help-title">
          <h2 id="related-help-title" className="text-lg font-semibold text-foreground">
            {isId ? "Panduan terkait" : "Related guides"}
          </h2>
          <ul className="mt-3 divide-y divide-border">
            {relatedArticles.map((related) => (
              <li key={related.slug} className="py-3 first:pt-0 last:pb-0">
                <Link
                  to="/help/$slug"
                  params={{ slug: related.slug }}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {related.displayTitle}
                </Link>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {related.displaySummary}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10 max-w-prose rounded-lg border border-border bg-card/60 p-4" aria-labelledby="help-report-title">
        <h2 id="help-report-title" className="font-semibold text-foreground">
          {isId ? "Menemukan informasi yang keliru?" : "Found something inaccurate?"}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {isId
            ? "Kirim laporan dengan judul dan alamat artikel sudah terisi agar pemeriksaan lebih terarah."
            : "Send a correction with the article title and URL already filled in, so the issue is easier to review."}
        </p>
        <p className="mt-3 text-sm">
          <Link
            to="/help/contact"
            search={{
              subject: isId
                ? `Koreksi panduan: ${article.displayTitle}`
                : `Help article correction: ${article.displayTitle}`,
              message: reportMessage,
              category: "teknis",
              project: "website",
            }}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            {isId ? "Laporkan kesalahan artikel →" : "Report an article issue →"}
          </Link>
        </p>
      </section>

      <p className="mt-8 font-mono text-xs">
        <Link to="/help/faq" className="text-primary hover:underline">
          ← {t.nav.faq}
        </Link>
      </p>
    </>
  );
}
