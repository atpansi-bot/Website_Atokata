import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getOrgWithGames } from "@/lib/walkthruism/orgs";
import catalog from "@/data/walkthruism/generated/catalog.json";

export const Route = createFileRoute("/walkthruism/studios/$slug")({
  loader: ({ params }) => {
    const org = getOrgWithGames("studio", params.slug);
    if (!org) throw notFound();
    const gamesBySlug = new Map(
      ((catalog as { games?: { slug: string; title: string }[] }).games || []).map((g) => [g.slug, g]),
    );
    const games = org.gameSlugs.map((s) => gamesBySlug.get(s)).filter(Boolean) as {
      slug: string;
      title: string;
    }[];
    return { org, games };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.org.name ?? "Studio",
      description: "Studio",
      path: `/walkthruism/studios/${loaderData?.org.slug ?? ""}`,
    }),
  component: function StudioDetail() {
    const { org, games } = Route.useLoaderData();
    return (
      <>
        <h1 className="font-serif text-4xl">{org.name}</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          {games.length === 0 ? "Belum ada judul." : `${games.length} judul.`}
        </p>
        <Link
          to="/walkthruism/games"
          search={{ studio: org.id } as never}
          className="mt-6 inline-block text-sm hover:underline"
        >
          /games?studio={org.id}
        </Link>
      </>
    );
  },
});
