import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/releases")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/releases" });
  },
  head: () =>
    pageHead({
      title: "Rilis",
      description: "Kalender rilis Walkthruism.",
      path: "/walkthruism/releases",
    }),
  component: function ReleasesShort() {
    return null;
  },
});
