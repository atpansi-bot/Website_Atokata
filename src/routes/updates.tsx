import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/updates")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/updates" });
  },
  head: () =>
    pageHead({
      title: "Pembaruan",
      description: "Arsip pembaruan Walkthruism.",
      path: "/walkthruism/updates",
    }),
  component: function UpdatesShort() {
    return null;
  },
});
