import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { platformsByFamily } from "@/lib/walkthruism/platforms";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/platforms")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    return { groups: platformsByFamily() };
  },
  head: () =>
    pageHead({
      title: "Platforms",
      description: "Database platform Walkthruism.",
      path: "/walkthruism/platforms",
    }),
  component: function PlatformsShort() {
    const { groups } = Route.useLoaderData();
    return (
      <WalkthruismChrome>
        <h1 className="font-serif text-4xl">Platform</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Filter: <code className="text-xs">/games?platform=…</code>
        </p>
        <div className="mt-10 space-y-10">
          {groups.map((g) => (
            <section key={g.family}>
              <h2 className="font-serif text-2xl capitalize">{g.family}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {g.platforms.map((p) => (
                  <li key={p.id} className="rounded-2xl border border-border p-4">
                    <Link
                      to="/walkthruism/platforms/$slug"
                      params={{ slug: p.slug }}
                      className="font-medium hover:underline"
                    >
                      {p.name}
                    </Link>
                    <Link
                      to="/walkthruism/games"
                      search={{ platform: p.id } as never}
                      className="mt-2 block text-xs hover:underline"
                    >
                      Filter game
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </WalkthruismChrome>
    );
  },
});
