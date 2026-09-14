import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listOrgsWithGames } from "@/lib/walkthruism/orgs";

export const Route = createFileRoute("/walkthruism/studios/")({
  loader: () => ({ orgs: listOrgsWithGames("studio") }),
  head: () =>
    pageHead({
      title: "Studios",
      description: "Database studio Walkthruism — filter /games?studio=…",
      path: "/walkthruism/studios",
    }),
  component: StudiosIndex,
});

function StudiosIndex() {
  const { orgs } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Studios</p>
      <h1 className="mt-2 font-serif text-4xl">Studio</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Filter: <code className="text-xs">/games?studio=…</code>
        {orgs.length === 0 ? " — belum ada entri studio; tambahkan di db/studios.json." : null}
      </p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2">
        {orgs.map((o) => (
          <li key={o.id} className="rounded-2xl border border-border p-4">
            <Link to="/walkthruism/studios/$slug" params={{ slug: o.slug }} className="font-serif text-xl hover:underline">
              {o.name}
            </Link>
            <Link to="/walkthruism/games" search={{ studio: o.id } as never} className="mt-2 block text-xs hover:underline">
              Filter game
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
