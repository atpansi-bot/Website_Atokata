import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getOrgWithGames } from "@/lib/walkthruism/orgs";
import catalog from "@/data/walkthruism/generated/catalog.json";

export const Route = createFileRoute("/walkthruism/developers/$slug")({
  loader: ({ params }) => {
    const org = getOrgWithGames("developer", params.slug);
    if (!org) throw notFound();
    const gamesBySlug = new Map(
      (
        (catalog as { games?: { slug: string; title: string; release_year?: number }[] }).games || []
      ).map((g) => [g.slug, g]),
    );
    const games = org.gameSlugs
      .map((s) => gamesBySlug.get(s))
      .filter(Boolean) as { slug: string; title: string; release_year?: number }[];
    return { org, games };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.org.name ?? "Developer",
      description: loaderData ? `Developer ${loaderData.org.name}` : "Developer",
      path: `/walkthruism/developers/${loaderData?.org.slug ?? ""}`,
    }),
  component: DeveloperDetail,
});

function DeveloperDetail() {
  const { org, games } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/developers" className="hover:underline">
          Developers
        </Link>
        {" / "}
        {org.name}
      </p>
      <h1 className="mt-2 font-serif text-4xl">{org.name}</h1>
      {org.description ? <p className="mt-2 text-muted-foreground">{org.description}</p> : null}
      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">ID</dt>
          <dd className="font-mono text-sm">{org.id}</dd>
        </div>
        {org.country ? (
          <div>
            <dt className="text-xs text-muted-foreground">Negara</dt>
            <dd className="text-sm">{org.country}</dd>
          </div>
        ) : null}
        {org.website ? (
          <div>
            <dt className="text-xs text-muted-foreground">Situs</dt>
            <dd className="text-sm">
              <a href={org.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {org.website}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>
      <section className="mt-10">
        <h2 className="font-serif text-2xl">Game di katalog</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {games.length === 0 ? "Belum ada judul untuk developer ini." : `${games.length} judul.`}
        </p>
        <ul className="mt-4 space-y-2">
          {games.map((g) => (
            <li key={g.slug}>
              <Link to="/walkthruism/games/$slug" params={{ slug: g.slug }} className="hover:underline">
                {g.title}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to="/walkthruism/games"
          search={{ developer: org.id } as never}
          className="mt-6 inline-block rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          /games?developer={org.id}
        </Link>
      </section>
    </>
  );
}
