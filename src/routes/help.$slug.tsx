import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { getHelpArticle, helpCategories } from "@/data/help";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/$slug")({
  loader: ({ params }) => {
    const article = getHelpArticle(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.article.title ?? "Bantuan",
      description: loaderData?.article.summary ?? "",
      path: `/help/${loaderData?.article.slug ?? ""}`,
    }),
  component: HelpArticlePage,
});

function HelpArticlePage() {
  const { article } = Route.useLoaderData();
  const category = helpCategories.find((item) => item.id === article.category);
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Hub Atokata", href: "https://atokata.my.id" },
          { label: "Bantuan", to: "/help" },
          { label: article.title },
        ]}
      />
      <PageHeader eyebrow={category?.name ?? "Bantuan"} title={article.title} description={article.summary} />
      <article className="max-w-2xl space-y-4 text-muted-foreground">
        {article.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>
      <p className="mt-8 text-sm">
        <Link to="/help/faq" className="hover:underline">
          Kembali ke FAQ
        </Link>
      </p>
    </>
  );
}
