import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/publishers")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/publishers" });
  },
  head: () =>
    pageHead({
      title: "Publishers",
      description: "Database publisher Walkthruism.",
      path: "/walkthruism/publishers",
    }),
  component: function PublishersShort() {
    return null;
  },
});
