import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { listPatchesForGame } from "@/lib/walkthruism/updates";

export const Route = createFileRoute("/walkthruism/games/$slug/updates/")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const patches = listPatchesForGame(game.slug);
    return { game, patches };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game ? `Updates — ${loaderData.game.title}` : "Updates",
      description: "Version and patch history for this title.",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/updates`,
    }),
  component: GameUpdatesIndex,
});

function GameUpdatesIndex() {
  const { game, patches } = Route.useLoaderData();

  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" · "}
        <Link to="/walkthruism/updates" className="hover:underline">
          All updates
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-4xl">Updates</h1>
      <p className="mt-2 text-sm text-muted-foreground">{patches.length} versi/patch dalam dataset.</p>
      {patches.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Belum ada patch notes untuk judul ini di source/updates.json.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {patches.map((p) => (
            <li key={p.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <Link
                to="/walkthruism/games/$slug/updates/$patchSlug"
                params={{ slug: game.slug, patchSlug: p.slug }}
                className="font-serif text-2xl hover:underline"
              >
                {p.version}
                {p.title ? ` — ${p.title}` : ""}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
                {[p.kind, p.releasedAt?.slice(0, 10)].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
