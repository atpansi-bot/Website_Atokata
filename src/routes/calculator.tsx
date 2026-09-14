import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { listCalculatorGames } from "@/lib/walkthruism/formula/calculator-modules";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";
import { notFound } from "@tanstack/react-router";

const LazyFullDamageCalculator = lazy(() =>
  import("@/components/walkthruism/full-damage-calculator").then((m) => ({
    default: m.FullDamageCalculator,
  })),
);

export const Route = createFileRoute("/calculator")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    return { games: listCalculatorGames() };
  },
  head: () =>
    pageHead({
      title: "Kalkulator",
      description: "Kalkulator kerusakan Walkthruism.",
      path: "/walkthruism/calculator",
    }),
  component: function CalculatorShort() {
    const { games } = Route.useLoaderData();
    return (
      <WalkthruismChrome>
        <h1 className="font-serif text-4xl">Kalkulator</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Hasil dihitung dari data dan rumus judul yang dipilih.
        </p>
        <div className="mt-8">
          <Suspense
            fallback={
              <div className="flex h-48 items-center justify-center rounded-xl border border-border/50 bg-card/40">
                <span className="text-sm text-muted-foreground animate-pulse">
                  Memuat kalkulator…
                </span>
              </div>
            }
          >
            <LazyFullDamageCalculator games={games} />
          </Suspense>
        </div>
      </WalkthruismChrome>
    );
  },
});
