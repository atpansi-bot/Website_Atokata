import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { gameHasMonsterArchive, listMonstersIfCapable } from "@/lib/walkthruism/monsters";

export const Route = createFileRoute("/walkthruism/games/$slug/monsters/")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
      ?.capabilities;
    const capable = gameHasMonsterArchive(game.slug, explicit);
    const monsters = capable ? listMonstersIfCapable(game.slug, explicit) : [];
    return { game, monsters, capable };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game ? `Monsters — ${loaderData.game.title}` : "Monsters",
      description: "Monster / boss archive for this title when the enemy system is enabled.",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/monsters`,
    }),
  component: MonstersIndex,
});

function MonstersIndex() {
  const { game, monsters, capable } = Route.useLoaderData();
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
          {t.walkthruism.monstersLabel}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{t.walkthruism.moduleNotEnabledMonsters}</p>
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
        {t.walkthruism.monstersLabel}
      </h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {monsters.length} {t.walkthruism.entriesCount}
      </p>
      {monsters.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">{t.walkthruism.noTitlesForItem}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {monsters.map((m) => (
            <li key={m.id} className="rounded-xl border border-border bg-card p-5">
              <Link
                to="/walkthruism/games/$slug/monsters/$monsterSlug"
                params={{ slug: game.slug, monsterSlug: m.slug }}
                className="text-lg font-bold text-foreground hover:text-primary hover:underline"
              >
                {m.name}
              </Link>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {[m.type, m.category, m.phases?.length ? `${m.phases.length} phases` : null]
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
