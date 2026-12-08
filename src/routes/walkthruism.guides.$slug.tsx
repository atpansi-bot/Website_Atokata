import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { wtGetGuide, wtListGuides } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/guides/$slug")({
  loader: async ({ params }) => {
    const guide = await wtGetGuide({ data: { slug: params.slug } });
    if (!guide) throw notFound();

    const allGuides = await wtListGuides();
    const currentIndex = allGuides.findIndex((g) => g.slug === guide.slug);
    const prevGuide = currentIndex > 0 ? allGuides[currentIndex - 1] : null;
    const nextGuide = currentIndex < allGuides.length - 1 ? allGuides[currentIndex + 1] : null;

    return { guide, prevGuide, nextGuide };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.guide.title ?? "Guide",
      description: loaderData?.guide.summary ?? "",
      path: `/walkthruism/guides/${loaderData?.guide.slug ?? ""}`,
    }),
  component: GuideDetail,
});

function GuideDetail() {
  const { guide, prevGuide, nextGuide } = Route.useLoaderData();
  const { lang, t } = useI18n();
  const tags = guide.tags || [];
  const relatedGames = guide.relatedGames || [];
  const relatedCharacters = guide.relatedCharacters || [];
  const relatedBosses = guide.relatedBosses || [];
  const relatedStages = guide.relatedStages || [];
  const relatedWeapons = guide.relatedWeapons || [];
  const sources = guide.sources || [];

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
            <Link to="/walkthruism/guides" className="hover:underline">{t.nav.guides}</Link>
          </li>
          <li aria-hidden="true">/</li>
          {guide.game?.slug ? (
            <>
              <li>
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: guide.game.slug }}
                  className="hover:underline"
                >
                  {guide.game.title || guide.game.slug}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          ) : null}
          <li className="font-medium text-foreground">{guide.title}</li>
        </ol>
      </nav>

      <div>
        <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
          {[guide.category || guide.content_kind, guide.difficulty].filter(Boolean).join(" · ")}
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {guide.title}
        </h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">
          {guide.updated_at
            ? `${t.common.updated} ${formatDate(guide.updated_at, lang)}`
            : t.walkthruism.title}
          {guide.game?.title ? ` · ${guide.game.title}` : ""}
        </p>

        {tags.length ? (
          <p className="mt-3 font-mono text-xs text-muted-foreground">
            {tags.map((tag) => `#${tag}`).join(" · ")}
          </p>
        ) : null}

        {guide.summary ? (
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">{guide.summary}</p>
        ) : null}
      </div>

      <div className="space-y-6">
        {guide.sections.map((s) => (
          <section key={s.position} className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold tracking-tight text-foreground">{s.heading}</h2>
            <div className="mt-3 max-w-none whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {s.body}
            </div>
          </section>
        ))}
      </div>

      <RelatedBlock title={t.walkthruism.relatedCharacters}>
        {relatedCharacters.map((c) => (
          <li key={c.slug}>
            {guide.game?.slug ? (
              <Link
                to="/walkthruism/games/$slug/characters/$characterSlug"
                params={{ slug: guide.game.slug, characterSlug: c.slug }}
                className="font-medium text-primary hover:underline"
              >
                {c.name || c.slug} →
              </Link>
            ) : (
              c.name || c.slug
            )}
          </li>
        ))}
      </RelatedBlock>

      <RelatedBlock title={t.walkthruism.relatedBosses}>
        {relatedBosses.map((b) => (
          <li key={b.slug}>
            {guide.game?.slug ? (
              <Link
                to="/walkthruism/games/$slug/monsters/$monsterSlug"
                params={{ slug: guide.game.slug, monsterSlug: b.slug }}
                className="font-medium text-primary hover:underline"
              >
                {b.name || b.slug} →
              </Link>
            ) : (
              b.name || b.slug
            )}
          </li>
        ))}
      </RelatedBlock>

      <RelatedBlock title={t.walkthruism.relatedStages}>
        {relatedStages.map((s) => (
          <li key={s.slug}>
            {guide.game?.slug ? (
              <Link
                to="/walkthruism/games/$slug/stages/$stageSlug"
                params={{ slug: guide.game.slug, stageSlug: s.slug }}
                className="font-medium text-primary hover:underline"
              >
                {s.name || s.slug} →
              </Link>
            ) : (
              s.name || s.slug
            )}
          </li>
        ))}
      </RelatedBlock>

      <RelatedBlock title={t.walkthruism.relatedWeapons}>
        {relatedWeapons.map((w) => (
          <li key={w.slug}>
            {guide.game?.slug ? (
              <Link
                to="/walkthruism/games/$slug/weapons/$weaponSlug"
                params={{ slug: guide.game.slug, weaponSlug: w.slug }}
                className="font-medium text-primary hover:underline"
              >
                {w.name || w.slug} →
              </Link>
            ) : (
              <span>{w.name || w.slug}</span>
            )}
          </li>
        ))}
      </RelatedBlock>

      <RelatedBlock title={t.walkthruism.relatedTitles}>
        {relatedGames.map((rg) => (
          <li key={rg.slug}>
            <Link
              to="/walkthruism/games/$slug"
              params={{ slug: rg.slug }}
              className="font-medium text-primary hover:underline"
            >
              {rg.title || rg.slug} →
            </Link>
          </li>
        ))}
      </RelatedBlock>

      {sources.length ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.referenceSources}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {sources.map((s, i) => (
              <li key={`${s.label}-${i}`}>
                {s.href ? (
                  <a href={s.href} className="text-primary hover:underline" rel="noopener noreferrer" target="_blank">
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

      <nav aria-label="Guide navigation" className="border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {prevGuide ? (
            <Link
              to="/walkthruism/guides/$slug"
              params={{ slug: prevGuide.slug }}
              className="group flex flex-col text-left text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                ← {t.walkthruism.prevGuide}
              </span>
              <span className="font-medium text-foreground">{prevGuide.title}</span>
            </Link>
          ) : (
            <div />
          )}

          <div className="flex gap-2">
            <Link
              to="/walkthruism/guides"
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {t.walkthruism.allGuidesBtn}
            </Link>
            {guide.game?.slug ? (
              <Link
                to="/walkthruism/games/$slug"
                params={{ slug: guide.game.slug }}
                className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
              >
                {guide.game.title || guide.game.slug}
              </Link>
            ) : null}
          </div>

          {nextGuide ? (
            <Link
              to="/walkthruism/guides/$slug"
              params={{ slug: nextGuide.slug }}
              className="group flex flex-col text-right text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                {t.walkthruism.nextGuide} →
              </span>
              <span className="font-medium text-foreground">{nextGuide.title}</span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </nav>
    </article>
  );
}

function RelatedBlock({ title, children }: { title: string; children: ReactNode }) {
  const arr = (Array.isArray(children) ? children : [children]).filter(Boolean);
  if (!arr.length) return null;
  return (
    <section className="rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-bold tracking-tight text-foreground">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">{children}</ul>
    </section>
  );
}
