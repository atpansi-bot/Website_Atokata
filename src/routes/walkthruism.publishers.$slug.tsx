import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { getOrgWithGames } from "@/lib/walkthruism/orgs";
import catalog from "@/data/walkthruism/generated/catalog.json";

export const Route = createFileRoute("/walkthruism/publishers/$slug")({
  loader: ({ params }) => {
    const org = getOrgWithGames("publisher", params.slug);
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
      title: loaderData?.org.name ?? "Publisher",
      description: loaderData ? `Publisher ${loaderData.org.name}` : "Publisher",
      path: `/walkthruism/publishers/${loaderData?.org.slug ?? ""}`,
    }),
  component: PublisherDetail,
});

function PublisherDetail() {
  const { org, games } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/publishers" className="hover:underline">
          {t.nav.publishers}
        </Link>
        {" / "}
        <span className="text-foreground">{org.name}</span>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{org.name}</h1>
      {org.description ? (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{org.description}</p>
      ) : null}
      <dl className="mt-8 grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
        <div>
          <dt className="font-mono text-xs text-muted-foreground">ID</dt>
          <dd className="mt-1 font-mono text-sm text-foreground">{org.id}</dd>
        </div>
        {org.country ? (
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.countryLabel}</dt>
            <dd className="mt-1 text-sm text-foreground">{org.country}</dd>
          </div>
        ) : null}
        {org.website ? (
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.websiteLabel}</dt>
            <dd className="mt-1 text-sm">
              <a
                href={org.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {org.website}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>
      <section className="mt-10">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.gamesInCatalog}</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {games.length === 0 ? t.walkthruism.noTitlesForItem : `${games.length} ${t.walkthruism.titlesUnit}.`}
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
          search={{ publisher: org.id } as never}
          className="mt-6 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          {t.walkthruism.filterGames} ↗
        </Link>
      </section>
    </>
  );
}
