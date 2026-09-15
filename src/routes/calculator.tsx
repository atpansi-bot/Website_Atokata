import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/calculator")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    throw redirect({ to: "/walkthruism/calculator" });
  },
  head: () =>
    pageHead({
      title: "Kalkulator",
      description: "Kalkulator kerusakan Walkthruism.",
      path: "/walkthruism/calculator",
    }),
  component: function CalculatorShort() {
    return null;
  },
});
