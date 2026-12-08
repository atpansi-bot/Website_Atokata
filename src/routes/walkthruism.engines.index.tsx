import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { listEnginesWithGames } from "@/lib/walkthruism/engines";

export const Route = createFileRoute("/walkthruism/engines/")({
  loader: () => ({ engines: listEnginesWithGames() }),
  head: () =>
    pageHead({
      title: "Engines",
      description: "Walkthruism game engine database.",
      path: "/walkthruism/engines",
    }),
  component: EnginesIndex,
});

function EnginesIndex() {
  const { engines } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs tracking-wider text-primary uppercase">{t.nav.engines}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{t.nav.engines}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.enginesPageDesc}
      </p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {engines.map((e) => (
          <li key={e.id} className="rounded-xl border border-border bg-card p-4">
            <Link
              to="/walkthruism/engines/$engineId"
              params={{ engineId: e.slug }}
              className="text-base font-bold text-foreground hover:text-primary hover:underline"
            >
              {e.name}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">{e.developer}</p>
            <p className="mt-1.5 font-mono text-xs text-muted-foreground">
              {e.gameCount} {t.walkthruism.titlesUnit} · {e.id}
            </p>
            <Link
              to="/walkthruism/games"
              search={{ engine: e.id } as never}
              className="mt-2 inline-block font-mono text-xs text-primary hover:underline"
            >
              {t.walkthruism.filterGames} ↗
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
