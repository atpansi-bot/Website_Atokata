import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { getCharacter } from "@/lib/walkthruism/characters";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import { resolveCapabilities, hasCapability } from "@/lib/walkthruism/capabilities";

export const Route = createFileRoute("/walkthruism/games/$slug/characters/$characterSlug")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const mod = getModuleForGame(game.id) || getModuleForGame(game.slug);
    const caps = resolveCapabilities({
      module: mod,
      explicit: (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
        ?.capabilities,
    });
    if (!hasCapability(caps, "hasCharacters")) throw notFound();
    const character = getCharacter(params.slug, params.characterSlug);
    if (!character) throw notFound();
    return { game, character };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.character
        ? `${loaderData.character.name} — ${loaderData.game.title}`
        : "Character",
      description: loaderData?.character.summary ?? "",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/characters/${loaderData?.character.slug ?? ""}`,
    }),
  component: CharacterDetail,
});

function CharacterDetail() {
  const { game, character: c } = Route.useLoaderData();

  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" / "}
        <Link
          to="/walkthruism/games/$slug/characters"
          params={{ slug: game.slug }}
          className="hover:underline"
        >
          Characters
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-5xl">{c.name}</h1>
      <p className="mt-2 text-muted-foreground">
        {[c.rarity != null ? `Rarity ${c.rarity}` : null, c.element, c.weapon, c.class, c.role]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {c.summary ? <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{c.summary}</p> : null}

      {c.stats?.length ? (
        <Section title="Stats">
          <ul className="grid gap-2 sm:grid-cols-2 text-sm">
            {c.stats.map((s) => (
              <li key={s.key}>
                <span className="text-muted-foreground">{s.label || s.key}: </span>
                {s.value}
                {s.unit ? ` ${s.unit}` : ""}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <AbilityBlock title="Abilities" items={c.abilities} />
      <AbilityBlock title="Skills" items={c.skills} />
      <AbilityBlock title="Talents" items={c.talents} />
      <AbilityBlock title="Passives" items={c.passives} />

      {c.progressionSystem ? (
        <Section title={c.progressionSystem.label || c.progressionSystem.kind}>
          <p className="text-xs text-muted-foreground">System: {c.progressionSystem.kind}</p>
          <ul className="mt-2 space-y-2 text-sm">
            {(c.progressionSystem.ranks || []).map((r) => (
              <li key={r.rank}>
                <strong>#{r.rank}</strong>
                {r.name ? ` ${r.name}` : ""}
                {r.description ? <span className="text-muted-foreground"> — {r.description}</span> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {c.materials?.length ? (
        <Section title="Materials">
          <ul className="space-y-1 text-sm">
            {c.materials.map((m, i) => (
              <li key={m.id || `${m.name}-${i}`}>
                {m.name}
                {m.quantity != null ? ` ×${m.quantity}` : ""}
                {m.purpose ? <span className="text-muted-foreground"> ({m.purpose})</span> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {(c.relatedWeaponIds?.length || c.relatedBossIds?.length) ? (
        <Section title="Related">
          <dl className="text-sm space-y-2">
            {c.relatedWeaponIds?.length ? (
              <div>
                <dt className="text-muted-foreground">Weapons</dt>
                <dd className="font-mono text-xs">{c.relatedWeaponIds.join(", ")}</dd>
              </div>
            ) : null}
            {c.relatedBossIds?.length ? (
              <div>
                <dt className="text-muted-foreground">Bosses</dt>
                <dd className="font-mono text-xs">{c.relatedBossIds.join(", ")}</dd>
              </div>
            ) : null}
          </dl>
        </Section>
      ) : null}
    </article>
  );
}

function Section({ title, children }: { title: string; children: import("react").ReactNode }) {
  return (
    <section className="mt-8 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
      <h2 className="font-serif text-2xl">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function AbilityBlock({
  title,
  items,
}: {
  title: string;
  items?: { id: string; name: string; type?: string; description?: string }[];
}) {
  if (!items?.length) return null;
  return (
    <Section title={title}>
      <ul className="space-y-3 text-sm">
        {items.map((a) => (
          <li key={a.id}>
            <p className="font-medium">
              {a.name}
              {a.type ? <span className="text-muted-foreground"> · {a.type}</span> : null}
            </p>
            {a.description ? <p className="text-muted-foreground">{a.description}</p> : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}
