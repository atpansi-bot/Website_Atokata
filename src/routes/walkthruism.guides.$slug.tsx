import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { wtGetGuide } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/guides/$slug")({
  loader: async ({ params }) => {
    const guide = await wtGetGuide({ data: { slug: params.slug } });
    if (!guide) throw notFound();
    return { guide };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.guide.title ?? "Panduan",
      description: loaderData?.guide.summary ?? "",
      path: `/walkthruism/guides/${loaderData?.guide.slug ?? ""}`,
    }),
  component: GuideDetail,
});

function GuideDetail() {
  const { guide } = Route.useLoaderData();
  const tags = guide.tags || [];
  const relatedGames = guide.relatedGames || [];
  const relatedCharacters = guide.relatedCharacters || [];
  const relatedBosses = guide.relatedBosses || [];
  const relatedStages = guide.relatedStages || [];
  const relatedWeapons = guide.relatedWeapons || [];
  const sources = guide.sources || [];

  return (
    <article>
      <p className="text-sm text-muted-foreground">
        <Link to="/walkthruism/guides" className="hover:underline">
          Panduan
        </Link>
        {" · "}
        {guide.game?.slug ? (
          <Link
            to="/walkthruism/games/$slug"
            params={{ slug: guide.game.slug }}
            className="hover:underline"
          >
            {guide.game.title || guide.game.slug}
          </Link>
        ) : (
          "—"
        )}
      </p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">{guide.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {[guide.category || guide.content_kind, guide.difficulty, guide.updated_at ? `diperbarui ${formatDate(guide.updated_at)}` : null]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {tags.length ? (
        <ul className="mt-3 flex flex-wrap gap-2 text-xs">
          {tags.map((t) => (
            <li key={t} className="rounded-full bg-secondary px-3 py-1">
              {t}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-4 max-w-2xl text-muted-foreground">{guide.summary}</p>

      <div className="mt-10 space-y-8">
        {(guide.sections || []).map((s) => (
          <section key={s.position}>
            <h2 className="font-serif text-2xl">
              {s.position}. {s.heading}
            </h2>
            <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">{s.body}</p>
          </section>
        ))}
      </div>

      <RelatedBlock title="Related games">
        {relatedGames.map((g) => (
          <li key={g.slug}>
            <Link to="/walkthruism/games/$slug" params={{ slug: g.slug }} className="hover:underline">
              {g.title || g.slug}
            </Link>
          </li>
        ))}
      </RelatedBlock>

      <RelatedBlock title="Related characters">
        {relatedCharacters.map((c) => (
          <li key={c.slug}>
            {guide.game?.slug ? (
              <Link
                to="/walkthruism/games/$slug/characters/$characterSlug"
                params={{ slug: guide.game.slug, characterSlug: c.slug }}
                className="hover:underline"
              >
                {c.name || c.slug}
              </Link>
            ) : (
              c.name || c.slug
            )}
          </li>
        ))}
      </RelatedBlock>

      <RelatedBlock title="Related bosses">
        {relatedBosses.map((b) => (
          <li key={b.slug}>
            {guide.game?.slug ? (
              <Link
                to="/walkthruism/games/$slug/monsters/$monsterSlug"
                params={{ slug: guide.game.slug, monsterSlug: b.slug }}
                className="hover:underline"
              >
                {b.name || b.slug}
              </Link>
            ) : (
              b.name || b.slug
            )}
          </li>
        ))}
      </RelatedBlock>

      <RelatedBlock title="Related stages">
        {relatedStages.map((s) => (
          <li key={s.slug}>
            {guide.game?.slug ? (
              <Link
                to="/walkthruism/games/$slug/stages/$stageSlug"
                params={{ slug: guide.game.slug, stageSlug: s.slug }}
                className="hover:underline"
              >
                {s.name || s.slug}
              </Link>
            ) : (
              s.name || s.slug
            )}
          </li>
        ))}
      </RelatedBlock>

      <RelatedBlock title="Related weapons">
        {relatedWeapons.map((w) => (
          <li key={w.slug} className="text-sm">
            {w.name || w.slug}
          </li>
        ))}
      </RelatedBlock>

      {sources.length ? (
        <section className="mt-10 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-serif text-2xl">Sources</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {sources.map((s, i) => (
              <li key={`${s.label}-${i}`}>
                {s.href ? (
                  <a href={s.href} className="hover:underline" rel="noopener noreferrer" target="_blank">
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
                {s.note ? <span className="text-muted-foreground"> — {s.note}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

function RelatedBlock({ title, children }: { title: string; children: ReactNode }) {
  const items = Array.isArray(children) ? children.filter(Boolean) : [children];
  // children is list of <li>
  const arr = (Array.isArray(children) ? children : [children]).filter(Boolean);
  if (!arr.length) return null;
  return (
    <section className="mt-8 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
      <h2 className="font-serif text-2xl">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">{children}</ul>
    </section>
  );
}
