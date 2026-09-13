import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { gameHasStageArchive, listStagesIfCapable } from "@/lib/walkthruism/stages";

export const Route = createFileRoute("/walkthruism/games/$slug/stages/")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
      ?.capabilities;
    const capable = gameHasStageArchive(game.slug, explicit);
    const stages = capable ? listStagesIfCapable(game.slug, explicit) : [];
    return { game, stages, capable };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game ? `Stages — ${loaderData.game.title}` : "Stages",
      description: "Stage / map archive when the game supports stage-based content.",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/stages`,
    }),
  component: StagesIndex,
});

function StagesIndex() {
  const { game, stages, capable } = Route.useLoaderData();

  if (!capable) {
    return (
      <article>
        <p className="text-xs text-muted-foreground">
          <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
            {game.title}
          </Link>
        </p>
        <h1 className="mt-2 font-serif text-4xl">Stages / Maps</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Judul ini tidak mengaktifkan sistem stage/map. Arsip tidak ditampilkan sebagai fitur kosong.
        </p>
      </article>
    );
  }

  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-4xl">Stages / Maps</h1>
      <p className="mt-2 text-sm text-muted-foreground">{stages.length} entri.</p>
      {stages.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Modul stage aktif, belum ada data di source/stages.json.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {stages.map((s) => (
            <li key={s.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <Link
                to="/walkthruism/games/$slug/stages/$stageSlug"
                params={{ slug: game.slug, stageSlug: s.slug }}
                className="font-serif text-2xl hover:underline"
              >
                {s.name}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
                {[s.kind, s.region, s.difficulty, s.recommendedLevel != null ? `Lv ${s.recommendedLevel}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
