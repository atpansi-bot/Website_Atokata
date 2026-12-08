import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
        ? `${loaderData.engine.name} by ${loaderData.engine.developer}`
        : "Engine database",
      path: `/walkthruism/engines/${loaderData?.engine.slug ?? ""}`,
    }),
  component: EngineDetail,
});

function EngineDetail() {
  const { engine, games } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/engines" className="hover:underline">
          {t.nav.engines}
        </Link>
        {" / "}
        <span className="text-foreground">{engine.name}</span>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{engine.name}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{engine.developer}</p>

      <dl className="mt-8 grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
        <div>
          <dt className="font-mono text-xs text-muted-foreground">ID</dt>
          <dd className="mt-1 font-mono text-sm text-foreground">{engine.id}</dd>
        </div>
        <div>
          <dt className="font-mono text-xs text-muted-foreground">Slug</dt>
          <dd className="mt-1 font-mono text-sm text-foreground">{engine.slug}</dd>
        </div>
        {engine.license ? (
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.licenseLabel}</dt>
            <dd className="mt-1 text-sm text-foreground">{engine.license}</dd>
          </div>
        ) : null}
        {engine.website ? (
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.websiteLabel}</dt>
            <dd className="mt-1 text-sm">
              <a
                href={engine.website}
                className="text-primary hover:underline"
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
        <section className="mt-8 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-foreground">{t.walkthruism.versionsLabel}</h2>
          <p className="mt-2 font-mono text-xs text-muted-foreground">{engine.versions.join(" · ")}</p>
        </section>
      ) : null}

      {engine.platforms.length > 0 ? (
        <section className="mt-6 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-foreground">{t.walkthruism.targetPlatformsLabel}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{engine.platforms.join(" · ")}</p>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.gamesInCatalog}</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {games.length === 0 ? t.walkthruism.noTitlesForItem : `${games.length} ${t.walkthruism.titlesUnit}.`}
        </p>
        {games.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {games.map((g) => (
              <li key={g.slug} className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm">
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: g.slug }}
                  className="font-medium text-foreground hover:text-primary hover:underline"
                >
                  {g.title}
                </Link>
                {g.release_year ? (
                  <span className="font-mono text-xs text-muted-foreground"> · {g.release_year}</span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        <Link
          to="/walkthruism/games"
          search={{ engine: engine.id } as never}
          className="mt-6 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          {t.walkthruism.filterGames} ↗
        </Link>
      </section>
    </>
  );
}
