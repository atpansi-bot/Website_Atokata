import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status/data-status";
import { getSystemStatus } from "@/lib/functions";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { formatDateTime } from "@/lib/utils";
import type { DataStatus } from "@/lib/social/types";

export const Route = createFileRoute("/help/status")({
  loader: () => getSystemStatus(),
  head: () =>
    pageHead({
      title: "System Status",
      description: "Health of the Atokata site and external data sources.",
      path: "/help/status",
    }),
  component: StatusPage,
});

function StatusPage() {
  const data = Route.useLoaderData();
  const { lang, t } = useI18n();

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.mainHub, href: "https://atokata.my.id" },
          { label: t.nav.help, to: "/help" },
          { label: t.nav.status },
        ]}
      />
      <PageHeader
        eyebrow={t.nav.status}
        title={resolveLocalized(lang, "Service Health", "Kesehatan Layanan")}
        description={resolveLocalized(
          lang,
          "Availability of the public data services used by Atokata. Local pages remain readable when an external source is unavailable.",
          "Ketersediaan layanan data publik yang digunakan Atokata. Halaman lokal tetap dapat dibaca saat sumber eksternal tidak tersedia.",
        )}
      />
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-sm">
          {resolveLocalized(lang, "Status snapshot", "Snapshot status")} ·{" "}
          <span suppressHydrationWarning>{formatDateTime(data.checkedAt, lang)}</span>
        </p>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {resolveLocalized(
            lang,
            "This page is generated during deployment, not a live uptime monitor. The source statuses below reflect checks made for that build and can change between deployments.",
            "Halaman ini dihasilkan saat deployment, bukan pemantau uptime langsung. Status sumber di bawah mencerminkan pemeriksaan pada proses build tersebut dan dapat berubah di antara deployment.",
          )}
        </p>
      </div>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {Object.entries(data.sources).map(([id, source]) => (
          <li key={id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold">{id === "github" ? "GitHub" : "Walkthruism"}</p>
              <StatusBadge status={source.status as DataStatus} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{source.source}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
