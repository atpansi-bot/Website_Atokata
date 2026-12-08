import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/platforms" className="hover:underline">
          {t.nav.platforms}
        </Link>
        {" / "}
        <span className="text-foreground">{platform.name}</span>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{platform.name}</h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground capitalize">{platform.family}</p>
      {platform.description ? (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{platform.description}</p>
      ) : null}

      <dl className="mt-8 grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
        <div>
          <dt className="font-mono text-xs text-muted-foreground">ID</dt>
          <dd className="mt-1 font-mono text-sm text-foreground">{platform.id}</dd>
        </div>
        {platform.manufacturer ? (
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.developerLabel}</dt>
            <dd className="mt-1 text-sm text-foreground">{platform.manufacturer}</dd>
          </div>
        ) : null}
      </dl>

      <section className="mt-10">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.gamesInCatalog}</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {games.length === 0
            ? t.walkthruism.noTitlesForItem
            : `${games.length} ${t.walkthruism.titlesUnit}.`}
        </p>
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
        <Link
          to="/walkthruism/games"
          search={{ platform: platform.id } as never}
          className="mt-6 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          {t.walkthruism.filterGames} ↗
        </Link>
      </section>
    </>
  );
}
