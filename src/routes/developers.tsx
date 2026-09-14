import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { listOrgsWithGames } from "@/lib/walkthruism/orgs";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/developers")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
    return { orgs: listOrgsWithGames("developer") };
  },
  head: () =>
    pageHead({
      title: "Developers",
      description: "Database developer Walkthruism.",
      path: "/walkthruism/developers",
    }),
  component: function DevelopersShort() {
    const { orgs } = Route.useLoaderData();
    return (
      <WalkthruismChrome>
        <h1 className="font-serif text-4xl">Developer</h1>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {orgs.map((o) => (
            <li key={o.id} className="rounded-2xl border border-border p-4">
              <Link
                to="/walkthruism/developers/$slug"
                params={{ slug: o.slug }}
                className="font-medium hover:underline"
              >
                {o.name}
              </Link>
              <Link
                to="/walkthruism/games"
                search={{ developer: o.id } as never}
                className="mt-2 block text-xs hover:underline"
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
