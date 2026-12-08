import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
  component: StudioDetail,
});

function StudioDetail() {
  const { org, games } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/studios" className="hover:underline">
          {t.walkthruism.studiosLabel}
        </Link>
        {" / "}
        <span className="text-foreground">{org.name}</span>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{org.name}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {games.length === 0 ? t.walkthruism.noTitlesForItem : `${games.length} ${t.walkthruism.titlesUnit}.`}
      </p>
      {games.length > 0 ? (
        <ul className="mt-6 space-y-2">
          {games.map((g) => (
            <li key={g.slug} className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm">
              <Link
                to="/walkthruism/games/$slug"
                params={{ slug: g.slug }}
                className="font-medium text-foreground hover:text-primary hover:underline"
              >
                {g.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <Link
        to="/walkthruism/games"
        search={{ studio: org.id } as never}
        className="mt-6 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
      >
        {t.walkthruism.filterGames} ↗
      </Link>
    </>
  );
}
