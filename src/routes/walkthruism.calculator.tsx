import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listCalculatorGames } from "@/lib/walkthruism/formula/calculator-modules";
import { FullDamageCalculator } from "@/components/walkthruism/full-damage-calculator";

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
        <code className="text-xs">CalculationEngine</code> — tanpa angka hardcoded. Engine baru didaftarkan ke registry tanpa menulis ulang halaman ini.
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        <Link to="/walkthruism/games" className="hover:underline">
          Katalog game
        </Link>
      </p>
      <div className="mt-8">
        <FullDamageCalculator games={games} />
      </div>
    </article>
  );
}
