import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/guides")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/guides" });
  },
  head: () =>
    pageHead({
      title: "Panduan & log",
      description: "Aktivitas katalog Walkthruism.",
      path: "/walkthruism/guides",
    }),
  component: function GuidesShort() {
    return null;
  },
});
