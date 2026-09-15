import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/developers")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/developers" });
  },
  head: () =>
    pageHead({
      title: "Developers",
      description: "Database developer Walkthruism.",
      path: "/walkthruism/developers",
    }),
  component: function DevelopersShort() {
    return null;
  },
});
