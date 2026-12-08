import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
  const { t } = useI18n();

  if (!capable) {
    return (
      <article>
        <p className="font-mono text-xs text-muted-foreground">
          <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
            {game.title}
          </Link>
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          {t.walkthruism.stagesLabel}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{t.walkthruism.moduleNotEnabledStages}</p>
      </article>
    );
  }

  return (
    <article>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        {t.walkthruism.stagesLabel}
      </h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {stages.length} {t.walkthruism.entriesCount}
      </p>
      {stages.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">{t.walkthruism.noTitlesForItem}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {stages.map((s) => (
            <li key={s.id} className="rounded-xl border border-border bg-card p-5">
              <Link
                to="/walkthruism/games/$slug/stages/$stageSlug"
                params={{ slug: game.slug, stageSlug: s.slug }}
                className="text-lg font-bold text-foreground hover:text-primary hover:underline"
              >
                {s.name}
              </Link>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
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
