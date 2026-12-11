import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status/data-status";
import { getSystemStatus } from "@/lib/functions";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { formatDateTime, relativeTime } from "@/lib/utils";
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
          "The main site runs independently of GitHub, Reddit, or MyAnimeList. When an external source stalls, local pages remain readable.",
          "Situs utama berjalan terpisah dari GitHub, Reddit, atau MyAnimeList. Bila salah satu sumber gagal merespons, halaman lain tetap dapat dibuka.",
        )}
      />
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-sm">
          {resolveLocalized(lang, "Build snapshot", "Snapshot build")} ·{" "}
          <span suppressHydrationWarning>{formatDateTime(data.checkedAt, lang)}</span> ·{" "}
          <span className="font-mono tabular-nums">{data.durationMs} ms</span>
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
              <p className="capitalize font-semibold">{id}</p>
              <StatusBadge status={source.status as DataStatus} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{source.source}</p>
            {source.sourceUpdatedAt ? (
              <p className="mt-1 text-xs text-muted-foreground" suppressHydrationWarning>
                {resolveLocalized(lang, "Source updated:", "Sumber diperbarui:")}{" "}
                {relativeTime(source.sourceUpdatedAt, lang)}
              </p>
            ) : null}
            {source.fetchedAt ? (
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums" suppressHydrationWarning>
                {resolveLocalized(lang, "Compiled:", "Kompilasi:")} {formatDateTime(source.fetchedAt, lang)}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}
