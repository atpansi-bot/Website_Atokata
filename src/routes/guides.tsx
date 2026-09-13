import { createFileRoute } from "@tanstack/react-router";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { buildActivityLog } from "@/data/walkthruism/activity-log";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";
import { notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/guides")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    return { entries: buildActivityLog() };
  },
  head: () =>
    pageHead({
      title: "Panduan & log",
      description: "Aktivitas katalog Walkthruism.",
      path: "/walkthruism/guides",
    }),
  component: function GuidesShort() {
    const { entries } = Route.useLoaderData();
    return (
      <WalkthruismChrome>
        <h1 className="font-serif text-4xl">Panduan & log</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {entries.length === 0
            ? "Belum ada entri."
            : "Aktivitas terbaru dari katalog."}
        </p>
        <ul className="mt-6 space-y-3">
          {entries.map((e) => (
            <li key={e.id} className="rounded-xl border border-border p-3 text-sm">
              <p className="font-medium">{e.title}</p>
              <p className="text-muted-foreground">{e.summary}</p>
            </li>
          ))}
        </ul>
      </WalkthruismChrome>
    );
  },
});
