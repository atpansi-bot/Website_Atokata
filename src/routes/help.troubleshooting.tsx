import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { troubleshootingSteps } from "@/data/help";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/troubleshooting")({
  head: () =>
    pageHead({
      title: "Troubleshooting",
      description: "Steps for common issues across the Atokata site.",
      path: "/help/troubleshooting",
    }),
  component: TroubleshootingPage,
});

function TroubleshootingPage() {
  const { lang, t } = useI18n();
  const isId = lang === "id";

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.mainHub, href: "https://atokata.my.id" },
          { label: t.nav.help, to: "/help" },
          { label: t.nav.troubleshooting },
        ]}
      />
      <PageHeader
        eyebrow={t.nav.troubleshooting}
        title={resolveLocalized(lang, "When something does not work", "Jika sesuatu tidak jalan")}
      />
      <div className="grid gap-4">
        {troubleshootingSteps.map((item) => (
          <section key={item.title} className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold tracking-tight text-foreground">{isId ? item.titleId : item.title}</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              {(isId ? item.stepsId : item.steps).map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <p className="mt-6 text-sm">
        {resolveLocalized(lang, "Still stuck?", "Masih belum selesai?")}{" "}
        <Link to="/help/contact" className="hover:underline">
          {t.contact.formTitle}
        </Link>
        .
      </p>
    </>
  );
}
