import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getPlatformWithGames } from "@/lib/walkthruism/platforms";
import catalog from "@/data/walkthruism/generated/catalog.json";

export const Route = createFileRoute("/walkthruism/platforms/$slug")({
  loader: ({ params }) => {
    const platform = getPlatformWithGames(params.slug);
    if (!platform) throw notFound();
    const gamesBySlug = new Map(
      (
        (catalog as { games?: { slug: string; title: string; release_year?: number }[] }).games || []
      ).map((g) => [g.slug, g]),
    );
    const games = platform.gameSlugs
      .map((s) => gamesBySlug.get(s))
      .filter(Boolean) as { slug: string; title: string; release_year?: number }[];
    return { platform, games };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.platform.name ?? "Platform",
      description: loaderData ? `Platform ${loaderData.platform.name}` : "Platform",
      path: `/walkthruism/platforms/${loaderData?.platform.slug ?? ""}`,
    }),
  component: PlatformDetail,
});

function PlatformDetail() {
  const { platform, games } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/platforms" className="hover:underline">
          Platforms
        </Link>
        {" / "}
        {platform.name}
      </p>
      <h1 className="mt-2 font-serif text-4xl">{platform.name}</h1>
      <p className="mt-2 text-sm text-muted-foreground capitalize">Family: {platform.family}</p>
      {platform.description ? (
        <p className="mt-2 text-muted-foreground">{platform.description}</p>
      ) : null}

      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">ID</dt>
          <dd className="font-mono text-sm">{platform.id}</dd>
        </div>
        {platform.manufacturer ? (
          <div>
            <dt className="text-xs text-muted-foreground">Manufacturer</dt>
            <dd className="text-sm">{platform.manufacturer}</dd>
          </div>
        ) : null}
      </dl>

      <section className="mt-10">
        <h2 className="font-serif text-2xl">Game di katalog</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {games.length === 0
            ? "Belum ada judul untuk platform ini."
            : `${games.length} judul.`}
        </p>
        <ul className="mt-4 space-y-2">
          {games.map((g) => (
            <li key={g.slug}>
              <Link
                to="/walkthruism/games/$slug"
                params={{ slug: g.slug }}
                className="hover:underline"
              >
                {g.title}
              </Link>
              {g.release_year ? (
                <span className="text-sm text-muted-foreground"> · {g.release_year}</span>
              ) : null}
            </li>
          ))}
        </ul>
        <Link
          to="/walkthruism/games"
          search={{ platform: platform.id } as never}
          className="mt-6 inline-block rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          /games?platform={platform.id}
        </Link>
      </section>
    </>
  );
}
