import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { wtGamesByPlatform, wtListPlatforms } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/platforms/$slug")({
  loader: async ({ params }) => {
    const platforms = await wtListPlatforms();
    const platform = platforms.find((p) => p.id === params.slug);
    if (!platform) throw notFound();
    const games = await wtGamesByPlatform({ data: { platformId: params.slug } });
    return { platform, games };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.platform.name ?? "Platform",
      description: `Game di ${loaderData?.platform.name ?? "platform"}`,
      path: `/walkthruism/platforms/${loaderData?.platform.id ?? ""}`,
    }),
  component: function PlatformDetail() {
    const { platform, games } = Route.useLoaderData();
    return (
      <>
        <Link to="/walkthruism/platforms" className="text-sm hover:underline">
          Semua platform
        </Link>
        <h1 className="mt-2 font-serif text-4xl">{platform.name}</h1>
        <p className="text-muted-foreground">{platform.family}</p>
        <ul className="mt-8 space-y-2">
          {games.map((g) => (
            <li key={g.id}>
              <Link to="/walkthruism/games/$slug" params={{ slug: g.slug }} className="hover:underline">
                {g.title}
              </Link>
              <span className="text-sm text-muted-foreground"> · {g.release_year}</span>
            </li>
          ))}
        </ul>
      </>
    );
  },
});
