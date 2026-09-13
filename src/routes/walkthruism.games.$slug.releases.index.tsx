import { Link, createFileRoute, notFound } from "@tanstack/react-router";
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
  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" · "}
        <Link to="/walkthruism/releases" className="hover:underline">
          All releases
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-4xl">Releases</h1>
      <p className="mt-2 text-sm text-muted-foreground">{releases.length} entri.</p>
      {releases.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Belum ada jadwal di source/releases-tracker.json untuk judul ini.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {releases.map((r) => (
            <li key={r.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <Link
                to="/walkthruism/games/$slug/releases/$releaseSlug"
                params={{ slug: game.slug, releaseSlug: r.slug }}
                className="font-serif text-2xl hover:underline"
              >
                {r.title}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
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
