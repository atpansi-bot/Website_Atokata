import { createFileRoute } from "@tanstack/react-router";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";
import { notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/releases")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    return {};
  },
  head: () =>
    pageHead({
      title: "Rilis",
      description: "Kalender rilis Walkthruism.",
      path: "/walkthruism/releases",
    }),
  component: function ReleasesShort() {
    return (
      <WalkthruismChrome>
        <h1 className="font-serif text-4xl">Rilis</h1>
        <p className="mt-2 text-sm text-muted-foreground">Belum ada jadwal rilis yang dipublikasikan.</p>
      </WalkthruismChrome>
    );
  },
});
