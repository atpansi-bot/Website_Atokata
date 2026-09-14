import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listEnginesWithGames } from "@/lib/walkthruism/engines";

export const Route = createFileRoute("/walkthruism/engines/")({
  loader: () => ({ engines: listEnginesWithGames() }),
  head: () =>
    pageHead({
      title: "Engine database",
      description: "Database mesin game Walkthruism — filter katalog dengan ?engine=.",
      path: "/walkthruism/engines",
    }),
  component: EnginesIndex,
});

function EnginesIndex() {
  const { engines } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Engine database</p>
      <h1 className="mt-2 font-serif text-4xl">Mesin game</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Setiap engine memiliki id, pengembang, versi yang diketahui, platform target, dan metadata.
        Filter katalog: <code className="text-xs">/games?engine=unreal</code>
      </p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2">
        {engines.map((e) => (
          <li key={e.id} className="rounded-2xl border border-border bg-card/40 p-4">
            <Link
              to="/walkthruism/engines/$engineId"
              params={{ engineId: e.slug }}
              className="font-serif text-xl hover:underline"
            >
              {e.name}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">{e.developer}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {e.gameCount} judul di katalog · id <span className="font-mono">{e.id}</span>
            </p>
            <Link
              to="/walkthruism/games"
              search={{ engine: e.id } as never}
              className="mt-3 inline-block text-xs hover:underline"
            >
              Filter game dengan engine ini
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
