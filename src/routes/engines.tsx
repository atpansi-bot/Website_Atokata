import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { listEnginesWithGames } from "@/lib/walkthruism/engines";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/engines")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    return { engines: listEnginesWithGames() };
  },
  head: () =>
    pageHead({
      title: "Engine database",
      description: "Database mesin game Walkthruism.",
      path: "/walkthruism/engines",
    }),
  component: function EnginesShort() {
    const { engines } = Route.useLoaderData();
    return (
      <WalkthruismChrome>
        <h1 className="font-serif text-4xl">Mesin game</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Filter: <code className="text-xs">/games?engine=…</code>
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {engines.map((e) => (
            <li key={e.id} className="rounded-2xl border border-border p-4">
              <Link
                to="/walkthruism/engines/$engineId"
                params={{ engineId: e.slug }}
                className="font-medium hover:underline"
              >
                {e.name}
              </Link>
              <p className="text-sm text-muted-foreground">{e.developer}</p>
              <Link
                to="/walkthruism/games"
                search={{ engine: e.id } as never}
                className="mt-2 inline-block text-xs hover:underline"
              >
                Filter game
              </Link>
            </li>
          ))}
        </ul>
      </WalkthruismChrome>
    );
  },
});
