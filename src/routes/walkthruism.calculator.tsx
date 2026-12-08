import { lazy, Suspense } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
      title: "Damage Calculator",
      description:
        "Walkthruism damage calculator driven strictly by per-title calculation modules and verified formulas.",
      path: "/walkthruism/calculator",
    }),
  component: CalculatorPage,
});

function CalculatorPage() {
  const { games } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        {t.walkthruism.calculatorTitle}
      </h1>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.calculatorDesc}
      </p>
      <p className="mt-3 font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/games" className="text-primary hover:underline">
          {t.walkthruism.searchButton} ↗
        </Link>
      </p>
      <div className="mt-8">
        <Suspense
          fallback={
            <div className="flex h-48 items-center justify-center rounded-xl border border-border bg-card">
              <span className="text-sm text-muted-foreground">
                {t.walkthruism.calculatorLoading}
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
