import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getEngineWithGames } from "@/lib/walkthruism/engines";
import catalog from "@/data/walkthruism/generated/catalog.json";

export const Route = createFileRoute("/walkthruism/engines/$engineId")({
  loader: ({ params }) => {
    const engine = getEngineWithGames(params.engineId);
    if (!engine) throw notFound();
    const gamesBySlug = new Map(
      (
        (
          catalog as {
            games?: { slug: string; title: string; developer?: string; release_year?: number }[];
          }
        ).games || []
      ).map((g) => [g.slug, g]),
    );
    const games = engine.gameSlugs
      .map((slug) => gamesBySlug.get(slug))
      .filter(Boolean) as {
      slug: string;
      title: string;
      developer?: string;
      release_year?: number;
    }[];
    return { engine, games };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.engine.name ?? "Engine",
      description: loaderData
        ? `${loaderData.engine.name} oleh ${loaderData.engine.developer}`
        : "Engine database",
      path: `/walkthruism/engines/${loaderData?.engine.slug ?? ""}`,
    }),
  component: EngineDetail,
});

function EngineDetail() {
  const { engine, games } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/engines" className="hover:underline">
          Engine database
        </Link>
        {" / "}
        {engine.name}
      </p>
      <h1 className="mt-2 font-serif text-4xl">{engine.name}</h1>
      <p className="mt-2 text-muted-foreground">{engine.developer}</p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">ID</dt>
          <dd className="font-mono text-sm">{engine.id}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Slug</dt>
          <dd className="font-mono text-sm">{engine.slug}</dd>
        </div>
        {engine.license ? (
          <div>
            <dt className="text-xs text-muted-foreground">Lisensi</dt>
            <dd className="text-sm">{engine.license}</dd>
          </div>
        ) : null}
        {engine.website ? (
          <div>
            <dt className="text-xs text-muted-foreground">Situs</dt>
            <dd className="text-sm">
              <a
                href={engine.website}
                className="hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                {engine.website}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>

      {engine.versions.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-serif text-2xl">Versi</h2>
          <p className="mt-2 text-sm text-muted-foreground">{engine.versions.join(" · ")}</p>
        </section>
      ) : null}

      {engine.platforms.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-serif text-2xl">Platform target</h2>
          <p className="mt-2 text-sm text-muted-foreground">{engine.platforms.join(" · ")}</p>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="font-serif text-2xl">Game di katalog</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {games.length === 0
            ? "Belum ada judul di katalog yang memakai engine ini."
            : `${games.length} judul.`}
        </p>
        {games.length > 0 ? (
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
        ) : null}
        <Link
          to="/walkthruism/games"
          search={{ engine: engine.id } as never}
          className="mt-6 inline-block rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          Buka filter /games?engine={engine.id}
        </Link>
      </section>
    </>
  );
}
