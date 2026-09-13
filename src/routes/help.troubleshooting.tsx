import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { troubleshootingSteps } from "@/data/help";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/troubleshooting")({
  head: () =>
    pageHead({
      title: "Pemecahan masalah",
      description: "Langkah untuk gangguan yang sering terjadi di situs Atokata.",
      path: "/help/troubleshooting",
    }),
  component: TroubleshootingPage,
});

function TroubleshootingPage() {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Hub Atokata", href: "https://atokata.my.id" },
          { label: "Bantuan", to: "/help" },
          { label: "Pemecahan masalah" },
        ]}
      />
      <PageHeader eyebrow="Troubleshooting" title="Jika sesuatu tidak jalan" />
      <div className="grid gap-4">
        {troubleshootingSteps.map((item) => (
          <section key={item.title} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
            <h2 className="font-serif text-2xl">{item.title}</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              {item.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <p className="mt-6 text-sm">
        Masih macet?{" "}
        <Link to="/help/contact" className="hover:underline">
          Kirim pesan
        </Link>
        .
      </p>
    </>
  );
}
