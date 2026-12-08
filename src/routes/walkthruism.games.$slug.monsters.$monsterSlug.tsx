import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { getMonster, gameHasMonsterArchive, listMonstersForGame } from "@/lib/walkthruism/monsters";
import { gameModuleRegistry } from "@/lib/walkthruism/modules/game-module";
import { listGuidesForGame } from "@/lib/walkthruism/guides";

export const Route = createFileRoute("/walkthruism/games/$slug/monsters/$monsterSlug")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
      ?.capabilities;
    if (!gameHasMonsterArchive(game.slug, explicit)) throw notFound();

    let monster = getMonster(params.slug, params.monsterSlug);
    const gameMod = gameModuleRegistry.get(params.slug);

    if (!monster && gameMod?.entities?.bosses) {
      const match = gameMod.entities.bosses.find(
        (b) => b.slug === params.monsterSlug || b.id === params.monsterSlug,
      );
      if (match) {
        monster = {
          id: match.id,
          slug: match.slug,
          name: match.name,
          gameId: game.id,
          gameSlug: game.slug,
          type: "boss",
          category: match.category,
          mechanics: match.mechanics,
          weaknesses: match.weaknesses,
          drops: match.drops,
        } as any;
      }
    }

    if (!monster) throw notFound();

    const allMonsters = listMonstersForGame(params.slug);
    const currentIndex = allMonsters.findIndex((m) => m.slug === monster?.slug);
    const prevMonster = currentIndex > 0 ? allMonsters[currentIndex - 1] : null;
    const nextMonster = currentIndex < allMonsters.length - 1 ? allMonsters[currentIndex + 1] : null;

    const moduleBoss = gameMod?.entities?.bosses?.find((b) => b.slug === monster?.slug);
    const stages = moduleBoss?.stages || [];
    const counterCharacters =
      moduleBoss?.counterCharacters ||
      (gameMod?.entities?.characters?.length
        ? [{ slug: gameMod.entities.characters[0]!.slug, name: gameMod.entities.characters[0]!.name }]
        : []);

    const allGuides = listGuidesForGame(params.slug);
    const relatedGuides = allGuides.slice(0, 3);

    return {
      game,
      monster,
      prevMonster,
      nextMonster,
      stages,
      counterCharacters,
      relatedGuides,
    };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.monster
        ? `${loaderData.monster.name} — ${loaderData.game.title}`
        : "Monster",
      description:
        loaderData?.monster.summary ||
        `Encounter overview, drops, and weaknesses for ${loaderData?.monster.name ?? "Boss"} in ${loaderData?.game.title ?? "Game"}.`,
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/monsters/${loaderData?.monster.slug ?? ""}`,
    }),
  component: MonsterDetail,
});

function MonsterDetail() {
  const {
    game,
    monster: m,
    prevMonster,
    nextMonster,
    stages,
    counterCharacters,
    relatedGuides,
  } = Route.useLoaderData();
  const { t } = useI18n();

  const phases = m.phases?.length
    ? [...m.phases].sort((a, b) => a.index - b.index)
    : null;

  return (
    <article className="space-y-8">
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/" className="hover:underline">{t.nav.home}</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/walkthruism" className="hover:underline">{t.walkthruism.title}</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
              {game.title}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/walkthruism/games/$slug/monsters" params={{ slug: game.slug }} className="hover:underline">
              {t.walkthruism.monstersLabel}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">{m.name}</li>
        </ol>
      </nav>

      <div>
        <span className="font-mono text-xs font-semibold tracking-wider text-destructive uppercase">
          {[m.type, m.category].filter(Boolean).join(" · ") || "Boss Encounter"}
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{m.name}</h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">
          {game.title}
          {m.hp ? ` · ${m.hp.toLocaleString("en-US")} HP` : ""}
        </p>
        {m.summary ? (
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">{m.summary}</p>
        ) : null}
      </div>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.mechanicsHeading}</h2>
        {m.mechanics?.length ? (
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-foreground">
            {m.mechanics.map((mech: string, idx: number) => (
              <li key={idx} className="leading-relaxed">{mech}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">—</p>
        )}

        {phases ? (
          <div className="mt-6 space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t.walkthruism.multiPhaseHeading}
            </h3>
            {phases.map((p) => (
              <div key={p.id} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-foreground">
                    Phase {p.index}: {p.name || `#${p.index}`}
                  </h4>
                  {p.hp ? (
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {p.hp.toLocaleString("en-US")} HP
                    </span>
                  ) : null}
                </div>
                {p.mechanics?.length ? (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                    {p.mechanics.map((pm, pidx) => (
                      <li key={pidx}>{pm}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {m.weaknesses?.length ? (
          <div className="mt-6 border-t border-border pt-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t.walkthruism.weaknessesHeading}
            </h3>
            <p className="mt-2 font-mono text-xs font-medium text-destructive">
              {m.weaknesses.join(" · ")}
            </p>
          </div>
        ) : null}
      </section>

      {stages.length > 0 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            {t.walkthruism.encounterLocationsHeading}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{t.walkthruism.encounterLocationsDesc}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {stages.map((st: any) => (
              <div key={st.id} className="rounded-lg border border-border bg-background p-3.5">
                <p className="text-sm font-bold text-foreground">{st.name}</p>
                <Link
                  to="/walkthruism/games/$slug/stages"
                  params={{ slug: game.slug }}
                  className="mt-1 inline-block font-mono text-xs text-primary hover:underline"
                >
                  {t.walkthruism.viewStageMap} →
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {m.drops?.length ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.dropsHeading}</h2>
          <ul className="mt-4 divide-y divide-border text-sm">
            {m.drops.map((d: any, idx: number) => (
              <li key={idx} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-medium text-foreground">{d.name}</span>
                  {d.quantity ? <span className="font-mono text-xs text-muted-foreground"> ×{d.quantity}</span> : null}
                </div>
                {d.rate ? (
                  <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-xs text-primary">
                    {d.rate}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {counterCharacters.length > 0 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            {t.walkthruism.recommendedCountersHeading}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{t.walkthruism.recommendedCountersDesc}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {counterCharacters.map((c: any) => (
              <Link
                key={c.slug}
                to="/walkthruism/games/$slug/characters/$characterSlug"
                params={{ slug: game.slug, characterSlug: c.slug }}
                className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                {c.name} →
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {relatedGuides.length > 0 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.guidesHeading}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {relatedGuides.map((g) => (
              <li key={g.slug}>
                <Link
                  to="/walkthruism/guides/$slug"
                  params={{ slug: g.slug }}
                  className="font-medium text-primary hover:underline"
                >
                  {g.title} →
                </Link>
                {g.summary ? <p className="mt-0.5 text-xs text-muted-foreground">{g.summary}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav aria-label="Boss navigation" className="border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {prevMonster ? (
            <Link
              to="/walkthruism/games/$slug/monsters/$monsterSlug"
              params={{ slug: game.slug, monsterSlug: prevMonster.slug }}
              className="group flex flex-col text-left text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                ← {t.walkthruism.prevBoss}
              </span>
              <span className="font-medium text-foreground">{prevMonster.name}</span>
            </Link>
          ) : (
            <div />
          )}

          <div className="flex gap-2">
            <Link
              to="/walkthruism/games/$slug/monsters"
              params={{ slug: game.slug }}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {t.walkthruism.allBossesBtn}
            </Link>
            <Link
              to="/walkthruism/games/$slug"
              params={{ slug: game.slug }}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {game.title}
            </Link>
          </div>

          {nextMonster ? (
            <Link
              to="/walkthruism/games/$slug/monsters/$monsterSlug"
              params={{ slug: game.slug, monsterSlug: nextMonster.slug }}
              className="group flex flex-col text-right text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                {t.walkthruism.nextBoss} →
              </span>
              <span className="font-medium text-foreground">{nextMonster.name}</span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </nav>
    </article>
  );
}
