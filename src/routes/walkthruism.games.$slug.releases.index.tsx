import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { listReleasesForGame, deriveStatus } from "@/lib/walkthruism/releases-tracker";

export const Route = createFileRoute("/walkthruism/games/$slug/releases/")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    return { game, releases: listReleasesForGame(game.slug) };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game ? `Releases — ${loaderData.game.title}` : "Releases",
      description: "Release calendar for this title.",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/releases`,
    }),
  component: GameReleases,
});

function GameReleases() {
  const { game, releases } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <article>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" · "}
        <Link to="/walkthruism/releases" className="text-primary hover:underline">
          {t.nav.releases}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{t.nav.releases}</h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {releases.length} {t.walkthruism.entriesCount}
      </p>
      {releases.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">{t.walkthruism.noReleasesYet}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {releases.map((r) => (
            <li key={r.id} className="rounded-xl border border-border bg-card p-5">
              <Link
                to="/walkthruism/games/$slug/releases/$releaseSlug"
                params={{ slug: game.slug, releaseSlug: r.slug }}
                className="text-lg font-bold text-foreground hover:text-primary hover:underline"
              >
                {r.title}
              </Link>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {r.kind}
                {r.version ? ` · ${r.version}` : ""}
                {deriveStatus(r) ? ` · ${deriveStatus(r)}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
