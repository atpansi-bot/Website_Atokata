import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { faqs, helpCategories } from "@/data/help";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/faq")({
  head: () => ({
    ...pageHead({
      title: "FAQ",
      description: "Pertanyaan yang sering muncul tentang situs Atokata.",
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
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Hub Atokata", href: "https://atokata.my.id" },
          { label: "Bantuan", to: "/help" },
          { label: "FAQ" },
        ]}
      />
      <PageHeader eyebrow="FAQ" title="Pertanyaan yang sering muncul" />
      {helpCategories.map((category) => {
        const items = faqs.filter((faq) => faq.category === category.id);
        if (items.length === 0) return null;
        return (
          <section key={category.id} className="mb-10">
            <h2 className="font-serif text-2xl">{category.name}</h2>
            <dl className="mt-4 grid gap-4">
              {items.map((faq) => (
                <div key={faq.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
                  <dt className="text-foreground">{faq.question}</dt>
                  <dd className="mt-2 text-sm text-muted-foreground">{faq.answer}</dd>
                  <p className="mt-2 text-sm">
                    <Link to="/help/$slug" params={{ slug: faq.id }} className="hover:underline">
                      Baca selengkapnya
                    </Link>
                  </p>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </>
  );
}
