import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/engines")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/engines" });
  },
  head: () =>
    pageHead({
      title: "Engine database",
      description: "Database mesin game Walkthruism.",
      path: "/walkthruism/engines",
    }),
  component: function EnginesShort() {
    return null;
  },
});
