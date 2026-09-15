import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/taxonomy")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/taxonomy" });
  },
  head: () =>
    pageHead({
      title: "Taksonomi",
      description: "Taksonomi global Walkthruism.",
      path: "/walkthruism/taxonomy",
    }),
  component: function TaxonomyShort() {
    return null;
  },
});
