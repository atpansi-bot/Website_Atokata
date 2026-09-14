import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { platformsByFamily } from "@/lib/walkthruism/platforms";

export const Route = createFileRoute("/walkthruism/platforms/")({
  loader: () => ({ groups: platformsByFamily() }),
  head: () =>
    pageHead({
      title: "Platforms",
      description: "Database platform Walkthruism — kelompokkan game dengan /games?platform=…",
      path: "/walkthruism/platforms",
    }),
  component: PlatformsIndex,
});

function PlatformsIndex() {
  const { groups } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Platforms</p>
      <h1 className="mt-2 font-serif text-4xl">Platform</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Game dikelompokkan per platform. Filter: <code className="text-xs">/games?platform=pc</code>
      </p>
      <div className="mt-12 space-y-12">
        {groups.map((g) => (
          <section key={g.family}>
            <h2 className="font-serif text-2xl capitalize">{g.family}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.platforms.map((p) => (
                <li key={p.id} className="rounded-2xl border border-border bg-card/40 p-4">
                  <Link
                    to="/walkthruism/platforms/$slug"
                    params={{ slug: p.slug }}
                    className="font-medium hover:underline"
                  >
                    {p.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {p.gameCount} judul · <span className="font-mono">{p.id}</span>
                  </p>
                  <Link
                    to="/walkthruism/games"
                    search={{ platform: p.id } as never}
                    className="mt-2 inline-block text-xs hover:underline"
                  >
                    Filter game
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
