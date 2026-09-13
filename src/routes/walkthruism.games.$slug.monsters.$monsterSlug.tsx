import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { getMonster, gameHasMonsterArchive } from "@/lib/walkthruism/monsters";
import type { MonsterPhase } from "@/lib/walkthruism/monsters";

export const Route = createFileRoute("/walkthruism/games/$slug/monsters/$monsterSlug")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
      ?.capabilities;
    if (!gameHasMonsterArchive(game.slug, explicit)) throw notFound();
    const monster = getMonster(params.slug, params.monsterSlug);
    if (!monster) throw notFound();
    return { game, monster };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.monster
        ? `${loaderData.monster.name} — ${loaderData.game.title}`
        : "Monster",
      description: loaderData?.monster.summary ?? "",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/monsters/${loaderData?.monster.slug ?? ""}`,
    }),
  component: MonsterDetail,
});

function MonsterDetail() {
  const { game, monster: m } = Route.useLoaderData();
  const phases = m.phases?.length
    ? [...m.phases].sort((a, b) => a.index - b.index)
    : null;

  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" / "}
        <Link
          to="/walkthruism/games/$slug/monsters"
          params={{ slug: game.slug }}
          className="hover:underline"
        >
          Monsters
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-5xl">{m.name}</h1>
      <p className="mt-2 text-muted-foreground">
        {[m.type, m.category].filter(Boolean).join(" · ")}
      </p>
      {m.summary ? <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{m.summary}</p> : null}

      {!phases ? (
        <Section title="Stats">
          <StatBlock
            hp={m.hp}
            defenses={m.defenses}
            resistances={m.resistances}
            weaknesses={m.weaknesses}
            mechanics={m.mechanics}
            stagger={m.stagger}
            parry={m.parry}
            dodge={m.dodge}
          />
        </Section>
      ) : (
        <div className="mt-8 space-y-6">
          <h2 className="font-serif text-2xl">Phases</h2>
          <p className="text-xs text-muted-foreground">
            Setiap phase memakai data sendiri (HP, resist, mechanics, behavior).
          </p>
          {phases.map((p) => (
            <PhaseCard key={p.id || p.index} phase={p} />
          ))}
        </div>
      )}

      {m.drops?.length ? (
        <Section title="Drops">
          <ul className="space-y-1 text-sm">
            {m.drops.map((d, i) => (
              <li key={d.id || `${d.name}-${i}`}>
                {d.name}
                {d.rate != null ? ` · ${d.rate}` : ""}
                {d.quantity ? ` · ${d.quantity}` : ""}
                {d.phaseIndex != null ? (
                  <span className="text-muted-foreground"> (phase {d.phaseIndex})</span>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </article>
  );
}

function PhaseCard({ phase: p }: { phase: MonsterPhase }) {
  return (
    <section className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
      <h3 className="font-serif text-xl">
        Phase {p.index}
        {p.name ? ` — ${p.name}` : ""}
      </h3>
      {p.behavior ? <p className="mt-2 text-sm text-muted-foreground">{p.behavior}</p> : null}
      <div className="mt-3">
        <StatBlock
          hp={p.hp}
          defenses={p.defenses}
          resistances={p.resistances}
          weaknesses={p.weaknesses}
          mechanics={p.mechanics}
          stagger={p.stagger}
          parry={p.parry}
          dodge={p.dodge}
        />
      </div>
    </section>
  );
}

function StatBlock(props: {
  hp?: number;
  defenses?: Record<string, number>;
  resistances?: Record<string, number>;
  weaknesses?: string[];
  mechanics?: string[];
  stagger?: { threshold?: number; window?: string; notes?: string };
  parry?: string;
  dodge?: string;
}) {
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-2">
      {props.hp != null ? (
        <div>
          <dt className="text-muted-foreground">HP</dt>
          <dd className="tabular-nums">{props.hp}</dd>
        </div>
      ) : null}
      {props.defenses && Object.keys(props.defenses).length ? (
        <div>
          <dt className="text-muted-foreground">Defenses</dt>
          <dd>
            {Object.entries(props.defenses)
              .map(([k, v]) => `${k}: ${v}`)
              .join(", ")}
          </dd>
        </div>
      ) : null}
      {props.resistances && Object.keys(props.resistances).length ? (
        <div>
          <dt className="text-muted-foreground">Resistances</dt>
          <dd>
            {Object.entries(props.resistances)
              .map(([k, v]) => `${k}: ${v}`)
              .join(", ")}
          </dd>
        </div>
      ) : null}
      {props.weaknesses?.length ? (
        <div>
          <dt className="text-muted-foreground">Weaknesses</dt>
          <dd>{props.weaknesses.join(", ")}</dd>
        </div>
      ) : null}
      {props.mechanics?.length ? (
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Mechanics</dt>
          <dd>{props.mechanics.join(" · ")}</dd>
        </div>
      ) : null}
      {props.stagger ? (
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Stagger</dt>
          <dd>
            {[
              props.stagger.threshold != null ? `threshold ${props.stagger.threshold}` : null,
              props.stagger.window,
              props.stagger.notes,
            ]
              .filter(Boolean)
              .join(" · ")}
          </dd>
        </div>
      ) : null}
      {props.parry ? (
        <div>
          <dt className="text-muted-foreground">Parry</dt>
          <dd>{props.parry}</dd>
        </div>
      ) : null}
      {props.dodge ? (
        <div>
          <dt className="text-muted-foreground">Dodge</dt>
          <dd>{props.dodge}</dd>
        </div>
      ) : null}
    </dl>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
      <h2 className="font-serif text-2xl">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
