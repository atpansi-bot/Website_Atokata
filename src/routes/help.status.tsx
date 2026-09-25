import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status/data-status";
import { getSystemStatus } from "@/lib/functions";
import { pageHead } from "@/lib/seo";
import { formatDateTime, relativeTime } from "@/lib/utils";
import type { DataStatus } from "@/lib/social/types";

export const Route = createFileRoute("/help/status")({
  loader: () => getSystemStatus(),
  head: () =>
    pageHead({
      title: "Status sistem",
      description: "Kesehatan situs Atokata dan sumber data eksternal.",
      path: "/help/status",
    }),
  component: StatusPage,
});

function StatusPage() {
  const data = Route.useLoaderData();
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Hub Atokata", href: "https://atokata.my.id" },
          { label: "Bantuan", to: "/help" },
          { label: "Status" },
        ]}
      />
      <PageHeader
        eyebrow="Status"
        title="Kesehatan layanan"
        description="Situs utama independen dari GitHub, Reddit, atau MyAnimeList. Jika salah satu gagal, halaman lain tetap bisa dibuka."
      />
      <div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
        <p className="text-sm">
          Situs: {data.ok ? "berjalan" : "terganggu"} · diperiksa <span suppressHydrationWarning>{formatDateTime(data.checkedAt)}</span> ·{" "}
          <span className="font-mono tabular-nums">{data.durationMs} ms</span>
        </p>
      </div>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {Object.entries(data.sources).map(([id, source]) => (
          <li key={id} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]">
            <div className="flex items-center justify-between gap-3">
              <p className="capitalize font-semibold">{id}</p>
              <StatusBadge status={source.status as DataStatus} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{source.source}</p>
            {source.sourceUpdatedAt ? (
              <p className="mt-1 text-xs text-muted-foreground" suppressHydrationWarning>
                Sumber diperbarui: {relativeTime(source.sourceUpdatedAt)}
              </p>
            ) : null}
            {source.fetchedAt ? (
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums" suppressHydrationWarning>
                Kompilasi: {formatDateTime(source.fetchedAt)}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}
