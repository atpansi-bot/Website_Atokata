import { lazy, Suspense } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listCalculatorGames } from "@/lib/walkthruism/formula/calculator-modules";

const LazyFullDamageCalculator = lazy(() =>
  import("@/components/walkthruism/full-damage-calculator").then((m) => ({
    default: m.FullDamageCalculator,
  })),
);

export const Route = createFileRoute("/walkthruism/calculator")({
  loader: () => ({ games: listCalculatorGames() }),
  head: () =>
    pageHead({
      title: "Damage calculator",
      description:
        "Kalkulator damage Walkthruism — hanya game dengan calculation module; hasil dari calculation engine.",
      path: "/walkthruism/calculator",
    }),
  component: CalculatorPage,
});

function CalculatorPage() {
  const { games } = Route.useLoaderData();

  return (
    <article>
      <h1 className="font-serif text-4xl">Damage calculator</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Hanya game yang mempunyai calculation module. Output dihitung oleh{" "}
        Hasil dihitung dari data dan rumus judul yang dipilih.
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        <Link to="/walkthruism/games" className="hover:underline">
          Katalog game
        </Link>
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
    </article>
  );
}
