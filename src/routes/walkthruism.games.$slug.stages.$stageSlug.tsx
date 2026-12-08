import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { getStage, gameHasStageArchive } from "@/lib/walkthruism/stages";

export const Route = createFileRoute("/walkthruism/games/$slug/stages/$stageSlug")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
      ?.capabilities;
    if (!gameHasStageArchive(game.slug, explicit)) throw notFound();
    const stage = getStage(params.slug, params.stageSlug);
    if (!stage) throw notFound();
    return { game, stage };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.stage ? `${loaderData.stage.name} — ${loaderData.game.title}` : "Stage",
      description: loaderData?.stage.summary ?? "",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/stages/${loaderData?.stage.slug ?? ""}`,
    }),
  component: StageDetail,
});

function StageDetail() {
  const { game, stage: s } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <article>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" / "}
        <Link to="/walkthruism/games/$slug/stages" params={{ slug: game.slug }} className="hover:underline">
          {t.walkthruism.stagesLabel}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{s.name}</h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {[s.kind, s.map, s.region, s.difficulty, s.recommendedLevel != null ? `Recommended Lv ${s.recommendedLevel}` : null]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {s.summary ? (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">{s.summary}</p>
      ) : null}

      {s.objectives?.length ? (
        <Section title="Objectives">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {s.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </Section>
      ) : null}

      {(s.enemyNames?.length || s.enemyIds?.length) ? (
        <Section title={t.walkthruism.monstersLabel}>
          <p className="text-sm text-foreground">{(s.enemyNames || s.enemyIds || []).join(", ")}</p>
          {s.enemyIds?.length ? (
            <ul className="mt-2 space-y-1 text-sm">
              {s.enemyIds.map((id) => (
                <li key={id}>
                  <Link
                    to="/walkthruism/games/$slug/monsters/$monsterSlug"
                    params={{ slug: game.slug, monsterSlug: id }}
                    className="text-primary hover:underline"
                  >
                    {id} →
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      ) : null}

      {s.waves?.length ? (
        <Section title="Waves">
          <ul className="space-y-3 text-sm">
            {s.waves.map((w) => (
              <li key={w.index} className="rounded-lg border border-border bg-background p-3.5">
                <p className="font-bold text-foreground">
                  Wave {w.index}
                  {w.name ? ` — ${w.name}` : ""}
                </p>
                {(w.enemyNames || w.enemyIds)?.length ? (
                  <p className="mt-1 text-muted-foreground">
                    {(w.enemyNames || w.enemyIds || []).join(", ")}
                  </p>
                ) : null}
                {w.notes ? <p className="mt-1 text-xs text-muted-foreground">{w.notes}</p> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {s.mechanics?.length ? (
        <Section title="Mechanics">
          <p className="text-sm text-muted-foreground">{s.mechanics.join(" · ")}</p>
        </Section>
      ) : null}

      {s.rewards?.length ? (
        <Section title="Rewards">
          <RewardList items={s.rewards} />
        </Section>
      ) : null}

      {s.drops?.length ? (
        <Section title={t.walkthruism.dropsHeading}>
          <RewardList items={s.drops} />
        </Section>
      ) : null}

      {s.unlockConditions?.length ? (
        <Section title="Unlock conditions">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {s.unlockConditions.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </Section>
      ) : null}

      {s.relatedGuideSlugs?.length ? (
        <Section title={t.walkthruism.guidesHeading}>
          <ul className="space-y-2 text-sm">
            {s.relatedGuideSlugs.map((g) => (
              <li key={g}>
                <Link
                  to="/walkthruism/guides/$slug"
                  params={{ slug: g }}
                  className="text-primary hover:underline"
                >
                  {g} →
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </article>
  );
}

function RewardList({
  items,
}: {
  items: { name: string; quantity?: number | string; rate?: number | string; firstClear?: boolean }[];
}) {
  return (
    <ul className="space-y-1 text-sm">
      {items.map((r, i) => (
        <li key={`${r.name}-${i}`}>
          {r.name}
          {r.quantity != null ? ` ×${r.quantity}` : ""}
          {r.rate != null ? ` · ${r.rate}` : ""}
          {r.firstClear ? <span className="text-muted-foreground"> (first clear)</span> : null}
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-bold tracking-tight text-foreground">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
