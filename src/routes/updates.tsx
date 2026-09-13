import { createFileRoute } from "@tanstack/react-router";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";
import { notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/updates")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    return {};
  },
  head: () =>
    pageHead({
      title: "Pembaruan",
      description: "Arsip pembaruan Walkthruism.",
      path: "/walkthruism/updates",
    }),
  component: function UpdatesShort() {
    return (
      <WalkthruismChrome>
        <h1 className="font-serif text-4xl">Pembaruan</h1>
        <p className="mt-2 text-sm text-muted-foreground">Belum ada catatan pembaruan yang dipublikasikan.</p>
      </WalkthruismChrome>
    );
  },
});
