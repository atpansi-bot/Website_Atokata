import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { getPatch } from "@/lib/walkthruism/updates";

export const Route = createFileRoute("/walkthruism/games/$slug/updates/$patchSlug")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const patch = getPatch(params.slug, params.patchSlug);
    if (!patch) throw notFound();
    return { game, patch };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.patch
        ? `${loaderData.patch.version} — ${loaderData.game.title}`
        : "Patch",
      description: loaderData?.patch.summary ?? "",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/updates/${loaderData?.patch.slug ?? ""}`,
    }),
  component: PatchDetail,
});

function PatchDetail() {
  const { game, patch: p } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <article>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" / "}
        <Link
          to="/walkthruism/games/$slug/updates"
          params={{ slug: game.slug }}
          className="hover:underline"
        >
          {t.nav.updates}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        {p.version}
        {p.title ? ` — ${p.title}` : ""}
      </h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {[p.kind, p.releasedAt?.slice(0, 10)].filter(Boolean).join(" · ")}
      </p>
      {p.summary ? (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">{p.summary}</p>
      ) : null}
      {p.notes ? (
        <section className="mt-6 max-w-2xl whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {p.notes}
        </section>
      ) : null}

      <StringList title="Characters added" items={p.charactersAdded} gameSlug={game.slug} kind="character" />
      <StringList title="Characters changed" items={p.charactersChanged} gameSlug={game.slug} kind="character" />
      <StringList title="Weapons added" items={p.weaponsAdded} />
      <StringList title="Balance changes" items={p.balanceChanges} />
      <StringList title="Bug fixes" items={p.bugFixes} />
      <StringList title="Events" items={p.events} />

      {p.changes?.length ? (
        <Section title="Changes">
          <ul className="space-y-2 text-sm">
            {p.changes.map((c, i) => (
              <li key={c.id || i}>
                <span className="font-mono text-xs text-muted-foreground">[{c.category}]</span> {c.summary}
                {c.details ? <p className="mt-0.5 text-xs text-muted-foreground">{c.details}</p> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {p.sources?.length ? (
        <Section title={t.walkthruism.referenceSources}>
          <ul className="space-y-1 text-sm">
            {p.sources.map((s, i) => (
              <li key={i}>
                {s.href ? (
                  <a
                    href={s.href}
                    className="text-primary hover:underline"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {s.label} ↗
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </article>
  );
}

function StringList({
  title,
  items,
  gameSlug,
  kind,
}: {
  title: string;
  items?: string[];
  gameSlug?: string;
  kind?: "character";
}) {
  if (!items?.length) return null;
  return (
    <Section title={title}>
      <ul className="space-y-1 text-sm">
        {items.map((item) => (
          <li key={item}>
            {kind === "character" && gameSlug ? (
              <Link
                to="/walkthruism/games/$slug/characters/$characterSlug"
                params={{ slug: gameSlug, characterSlug: item }}
                className="text-primary hover:underline"
              >
                {item} →
              </Link>
            ) : (
              item
            )}
          </li>
        ))}
      </ul>
    </Section>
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
