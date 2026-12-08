import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
  const { t } = useI18n();

  return (
    <article>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" · "}
        <Link to="/walkthruism/updates" className="text-primary hover:underline">
          {t.nav.updates}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{t.nav.updates}</h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {patches.length} {t.walkthruism.entriesCount}
      </p>
      {patches.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">{t.walkthruism.noPatchesYet}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {patches.map((p) => (
            <li key={p.id} className="rounded-xl border border-border bg-card p-5">
              <Link
                to="/walkthruism/games/$slug/updates/$patchSlug"
                params={{ slug: game.slug, patchSlug: p.slug }}
                className="text-lg font-bold text-foreground hover:text-primary hover:underline"
              >
                {p.version}
                {p.title ? ` — ${p.title}` : ""}
              </Link>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {[p.kind, p.releasedAt?.slice(0, 10)].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
