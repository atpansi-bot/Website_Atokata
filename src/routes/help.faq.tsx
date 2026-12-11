import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { faqs, helpCategories, localizeHelpCategory } from "@/data/help";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/faq")({
  head: () => ({
    ...pageHead({
      title: "FAQ",
      description: "Common questions about the Atokata site and ecosystem.",
      path: "/help/faq",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }),
      },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  const { lang, t } = useI18n();
  const isId = lang === "id";

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.mainHub, href: "https://atokata.my.id" },
          { label: t.nav.help, to: "/help" },
          { label: t.nav.faq },
        ]}
      />
      <PageHeader
        eyebrow={t.nav.faq}
        title={isId ? "Pertanyaan yang Sering Muncul" : "Frequently Asked Questions"}
      />
      {helpCategories.map((rawCategory) => {
        const category = localizeHelpCategory(rawCategory, lang);
        const items = faqs.filter((faq) => faq.category === category.id);
        if (items.length === 0) return null;
        return (
          <section key={category.id} className="mb-10">
            <h2 className="text-xl font-bold text-foreground">{category.displayName}</h2>
            <div className="mt-4 grid gap-4">
              {items.map((faq) => (
                <div key={faq.id} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold text-foreground">
                    {isId ? faq.questionId : faq.question}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {isId ? faq.answerId : faq.answer}
                  </p>
                  <p className="mt-3 font-mono text-xs">
                    <Link to="/help/$slug" params={{ slug: faq.id }} className="text-primary hover:underline">
                      {t.common.readMore} →
                    </Link>
                  </p>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
