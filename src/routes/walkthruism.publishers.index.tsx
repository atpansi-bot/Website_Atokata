import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listOrgsWithGames } from "@/lib/walkthruism/orgs";

export const Route = createFileRoute("/walkthruism/publishers/")({
  loader: () => ({ orgs: listOrgsWithGames("publisher") }),
  head: () =>
    pageHead({
      title: "Publishers",
      description: "Database publisher Walkthruism — filter /games?publisher=…",
      path: "/walkthruism/publishers",
    }),
  component: PublishersIndex,
});

function PublishersIndex() {
  const { orgs } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Publishers</p>
      <h1 className="mt-2 font-serif text-4xl">Publisher</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Filter katalog: <code className="text-xs">/games?publisher=…</code>
      </p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2">
        {orgs.map((o) => (
          <li key={o.id} className="rounded-2xl border border-border bg-card/40 p-4">
            <Link
              to="/walkthruism/publishers/$slug"
              params={{ slug: o.slug }}
              className="font-serif text-xl hover:underline"
            >
              {o.name}
            </Link>
            <p className="mt-2 text-xs text-muted-foreground">
              {o.gameCount} judul · <span className="font-mono">{o.id}</span>
            </p>
            <Link
              to="/walkthruism/games"
              search={{ publisher: o.id } as never}
              className="mt-3 inline-block text-xs hover:underline"
            >
              Filter game
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
