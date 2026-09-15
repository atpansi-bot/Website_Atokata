import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/platforms")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/platforms" });
  },
  head: () =>
    pageHead({
      title: "Platforms",
      description: "Database platform Walkthruism.",
      path: "/walkthruism/platforms",
    }),
  component: function PlatformsShort() {
    return null;
  },
});
