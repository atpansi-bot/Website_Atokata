import type { ReactNode } from "react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { WikimediaMediaCarousel } from "@/components/walkthruism/wikimedia-media-carousel";
import { useI18n } from "@/lib/i18n";
import { gameDetailHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { getGameDetailViewWithGuides } from "@/lib/walkthruism/db/detail";
import { listGames } from "@/lib/walkthruism/db/client";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import { resolveCapabilities, activeCapabilities } from "@/lib/walkthruism/capabilities";
import { CapabilityGate } from "@/components/walkthruism/capability-gate";
import { DamageCalculator } from "@/components/walkthruism/damage-calculator";
import { DataProvenancePanel } from "@/components/walkthruism/data-provenance-panel";
import { LibraryGameControl } from "@/components/walkthruism/personal-library";

export const Route = createFileRoute("/walkthruism/games/$slug/")({
  loader: async ({ params }) => {
    const detail = await getGameDetailViewWithGuides(params.slug);
    if (!detail) throw notFound();

    const allGames = listGames();
    const currentIndex = allGames.findIndex((g) => g.slug === detail.game.slug);
    const prevGame = currentIndex > 0 ? allGames[currentIndex - 1] : null;
    const nextGame = currentIndex < allGames.length - 1 ? allGames[currentIndex + 1] : null;

    return { detail, prevGame, nextGame };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.detail) return { meta: [] };
    const { game, developers, publishers, platforms, genres } = loaderData.detail;
    return gameDetailHead({
      title: game.title,
      slug: game.slug,
      description:
        game.description || `${game.title} — catalog metadata, entity archives, and reference guides.`,
      year: game.releaseYear ?? undefined,
      developer: developers[0]?.name,
      publisher: publishers[0]?.name,
      platforms: platforms.map((p) => p.name),
      genres: genres.map((g) => g.name),
      rating: game.rating
        ? {
            score: game.rating.score,
            scale: game.rating.scale,
            voteCount: game.rating.voteCount,
          }
        : undefined,
      siteSubdomain: "walkthruism",
    });
  },
  component: GameDetailPage,
});

function GameDetailPage() {
  const { detail, prevGame, nextGame } = Route.useLoaderData();
  const { lang, t } = useI18n();
  const {
    game,
    alternativeTitles,
    developers,
    publishers,
    studios,
    engines,
    platforms,
    genres,
    tags,
    releases,
    versions,
    seriesGames,
    relatedByGenre,
    relatedByDeveloper,
    guides,
    officialLinks,
    contentDescriptors,
    ageRatings,
    graph,
    catalogProvenance,
  } = detail;

  const gameModule = getModuleForGame(game.id) || getModuleForGame(game.slug);
  const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities } | undefined)
    ?.capabilities;
  const caps = resolveCapabilities({ explicit, module: gameModule });
  const activeCaps = activeCapabilities(caps);

  const moduleLinks: { show: boolean; to: string; label: string }[] = [
    { show: caps.hasCharacters, to: "/walkthruism/games/$slug/characters", label: t.walkthruism.characterDbLink },
    { show: caps.hasWeapons, to: "/walkthruism/games/$slug/weapons", label: t.walkthruism.weaponDbLink },
    { show: Boolean(caps.hasBosses || caps.hasEnemies), to: "/walkthruism/games/$slug/monsters", label: t.walkthruism.monsterDbLink },
    {
      show: Boolean(caps.hasStages || caps.hasMaps || caps.hasLocations || caps.hasDungeons),
      to: "/walkthruism/games/$slug/stages",
      label: t.walkthruism.stageDbLink,
    },
    { show: true, to: "/walkthruism/games/$slug/updates", label: t.walkthruism.updateDbLink },
    { show: true, to: "/walkthruism/games/$slug/releases", label: t.walkthruism.releaseDbLink },
    { show: Boolean(caps.hasCurrency || caps.hasBanners), to: "/walkthruism/games/$slug/currency", label: t.walkthruism.currencyDbLink },
  ];

  return (
    <article>
      {/* Breadcrumbs */}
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
            <Link to="/walkthruism/games" className="hover:underline">{t.walkthruism.allGamesBtn}</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">{game.title}</li>
        </ol>
      </nav>

      <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        {game.title}
      </h1>

      {alternativeTitles.length > 0 ? (
        <p className="mt-2 font-mono text-xs text-muted-foreground">
          {t.walkthruism.alsoKnownAs}: {alternativeTitles.join(" · ")}
        </p>
      ) : null}

      <p className="mt-2 font-mono text-xs text-muted-foreground tabular-nums">
        {game.releaseYear ?? "—"}
        {game.status ? ` · ${game.status}` : ""}
        {game.rating ? ` · ${game.rating.source} ${game.rating.score}/${game.rating.scale}` : ""}
      </p>

      {game.description ? (
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground">{game.description}</p>
      ) : null}

      <WikimediaMediaCarousel searchTerm={game.title} entityLabel={game.title} lang={lang} />

      <div className="mt-5">
        <LibraryGameControl slug={game.slug} title={game.title} />
      </div>

      {/* Module Doorways */}
      <div className="mt-6 flex flex-wrap gap-2">
        {moduleLinks
          .filter((item) => item.show)
          .map((item) => (
            <Link
              key={item.to}
              to={item.to as never}
              params={{ slug: game.slug } as never}
              className="inline-flex items-center rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              {item.label} →
            </Link>
          ))}
      </div>

      {activeCaps.length > 0 ? (
        <section className="mt-6 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-foreground">{t.walkthruism.supportedSystemsHeading}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{t.walkthruism.supportedSystemsDesc}</p>
          <p className="mt-3 font-mono text-xs text-foreground">
            {activeCaps.map((c) => c.label).join(" · ")}
          </p>
        </section>
      ) : (
        <p className="mt-6 text-xs text-muted-foreground">{t.walkthruism.noAdvancedModules}</p>
      )}

      <CapabilityGate caps={caps} require="hasGuides">
        <span className="sr-only">Guides enabled</span>
      </CapabilityGate>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Section title={t.walkthruism.developerLabel}>
          {developers.length ? (
            <ul className="space-y-2 text-sm">
              {developers.map((d) => (
                <li key={d.id}>
                  <Link
                    to="/walkthruism/games"
                    search={{ q: d.name } as never}
                    className="font-medium text-primary hover:underline"
                  >
                    {d.name}
                  </Link>
                  {d.country ? <span className="text-muted-foreground"> · {d.country}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Section>

        <Section title={t.walkthruism.publisherLabel}>
          {publishers.length ? (
            <ul className="space-y-2 text-sm">
              {publishers.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/walkthruism/games"
                    search={{ q: p.name } as never}
                    className="font-medium text-primary hover:underline"
                  >
                    {p.name}
                  </Link>
                  {p.country ? <span className="text-muted-foreground"> · {p.country}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Section>

        <Section title={t.walkthruism.genreLabel}>
          {genres.length ? (
            <ul className="space-y-2 text-sm">
              {genres.map((g) => (
                <li key={g.id}>
                  <Link
                    to="/walkthruism/genres/$slug"
                    params={{ slug: g.slug || g.id }}
                    className="font-medium text-primary hover:underline"
                  >
                    {g.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Section>

        <Section title={t.walkthruism.platformLabel}>
          {platforms.length ? (
            <ul className="space-y-2 text-sm">
              {platforms.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/walkthruism/platforms/$slug"
                    params={{ slug: p.slug || p.id }}
                    className="font-medium text-primary hover:underline"
                  >
                    {p.name}
                  </Link>
                  {p.family ? <span className="font-mono text-xs text-muted-foreground"> · {p.family}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Section>

        <Section title={t.walkthruism.engineLabel}>
          {engines.length ? (
            <ul className="space-y-2 text-sm">
              {engines.map((e) => (
                <li key={e.id}>
                  <Link
                    to="/walkthruism/games"
                    search={{ q: e.name } as never}
                    className="font-medium text-primary hover:underline"
                  >
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t.walkthruism.notRecordedYet}</p>
          )}
        </Section>

        <Section title={t.walkthruism.tagsLabel}>
          {tags.length ? (
            <ul className="flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-xs">
              {tags.map((tag) => (
                <li key={tag.id}>
                  <Link
                    to="/walkthruism/games"
                    search={{ tag: tag.name } as never}
                    className="text-primary hover:underline"
                  >
                    #{tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Section>
      </div>

      <Section title={t.walkthruism.releaseStatusHeading} className="mt-8">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.statusFieldLabel}</dt>
            <dd className="mt-0.5 text-foreground">{game.status}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.yearFieldLabel}</dt>
            <dd className="mt-0.5 font-mono tabular-nums text-foreground">{game.releaseYear ?? "—"}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.releaseDateFieldLabel}</dt>
            <dd className="mt-0.5 font-mono tabular-nums text-foreground">{game.releaseDate ?? "—"}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.updatedFieldLabel}</dt>
            <dd className="mt-0.5 font-mono tabular-nums text-foreground">
              {game.updatedAt ? formatDate(game.updatedAt, lang) : "—"}
            </dd>
          </div>
        </dl>
        {releases.length > 0 ? (
          <ul className="mt-4 space-y-1 border-t border-border/70 pt-3 font-mono text-xs">
            {releases.map((r) => (
              <li key={r.id} className="text-muted-foreground">
                {r.platformId ? (
                  <Link
                    to="/walkthruism/platforms/$slug"
                    params={{ slug: r.platformId }}
                    className="inline-flex min-h-6 items-center text-primary hover:underline"
                  >
                    {r.platformId}
                  </Link>
                ) : (
                  "—"
                )}
                {r.releaseDate ? ` · ${r.releaseDate}` : ""}
                {r.versionLabel ? ` · ${r.versionLabel}` : ""}
              </li>
            ))}
          </ul>
        ) : null}
        {versions.length > 0 ? (
          <ul className="mt-3 space-y-1 font-mono text-xs text-muted-foreground">
            {versions.map((v) => (
              <li key={v.id}>
                {v.label}
                {v.releasedAt ? ` · ${v.releasedAt}` : ""}
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      <Section title={t.walkthruism.ratingHeading} className="mt-6">
        {game.rating ? (
          <p className="text-sm text-foreground">
            {game.rating.source}: <strong className="font-mono">{game.rating.score}</strong> / {game.rating.scale}
            {game.rating.voteCount != null ? ` · ${game.rating.voteCount} ${t.walkthruism.votesUnit}` : ""}
          </p>
        ) : (
          <Empty />
        )}
        {ageRatings.length > 0 ? (
          <ul className="mt-2 space-y-1 font-mono text-xs text-muted-foreground">
            {ageRatings.map((a, i) => (
              <li key={`${a.system}-${a.code}-${i}`}>
                {a.system}: {a.code}
                {a.descriptors?.length ? ` (${a.descriptors.join(", ")})` : ""}
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      <DataProvenancePanel
        provenance={catalogProvenance}
        recordUpdatedAt={game.updatedAt}
        ratingSource={game.rating?.source}
        lang={lang}
      />

      {contentDescriptors.length > 0 ? (
        <Section title={t.walkthruism.descriptorsHeading} className="mt-6">
          <p className="font-mono text-xs text-muted-foreground">{contentDescriptors.join(" · ")}</p>
        </Section>
      ) : null}

      {officialLinks.length > 0 ? (
        <Section title={t.walkthruism.officialLinksHeading} className="mt-6">
          <ul className="space-y-2 text-sm">
            {officialLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="text-primary hover:underline"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {seriesGames.length > 0 ? (
        <Section title={t.walkthruism.seriesHeading} className="mt-6">
          <EntityLinks items={seriesGames} />
        </Section>
      ) : null}

      <Section title={t.walkthruism.relatedByGenreHeading} className="mt-6">
        {relatedByGenre.length ? <EntityLinks items={relatedByGenre} /> : <Empty />}
      </Section>

      <Section title={t.walkthruism.relatedByDevHeading} className="mt-6">
        {relatedByDeveloper.length ? <EntityLinks items={relatedByDeveloper} /> : <Empty />}
      </Section>

      {studios.length > 0 ? (
        <Section title={t.walkthruism.studiosLabel} className="mt-6">
          <ul className="space-y-2 text-sm">
            {studios.map((s) => (
              <li key={s.id}>
                <Link
                  to="/walkthruism/games"
                  search={{ q: s.name } as never}
                  className="text-primary hover:underline"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title={t.walkthruism.guidesHeading} className="mt-6">
        {guides.length ? (
          <ul className="space-y-3">
            {guides.map((g) => (
              <li key={g.slug} className="rounded-lg border border-border bg-background p-4">
                <Link
                  to="/walkthruism/guides/$slug"
                  params={{ slug: g.slug }}
                  className="font-semibold text-foreground hover:text-primary hover:underline"
                >
                  {g.title}
                </Link>
                {g.summary ? <p className="mt-1 text-xs text-muted-foreground">{g.summary}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t.walkthruism.noGuidesForGame}</p>
        )}
      </Section>

      <Section title={t.walkthruism.graphHeading} className="mt-6">
        <p className="mb-3 text-xs text-muted-foreground">{t.walkthruism.graphDesc}</p>
        <ul className="space-y-2 text-sm">
          {graph.developers.length > 0 ? (
            <li>
              <span className="text-muted-foreground">{t.walkthruism.developerLabel} → </span>
              {graph.developers.map((n, i) => (
                <span key={n.id}>
                  {i > 0 ? ", " : ""}
                  {n.href ? (
                    <Link
                      to="/walkthruism/games"
                      search={{ q: n.label } as never}
                      className="text-primary hover:underline"
                    >
                      {n.label}
                    </Link>
                  ) : (
                    n.label
                  )}
                </span>
              ))}
            </li>
          ) : null}
          {graph.publishers.length > 0 ? (
            <li>
              <span className="text-muted-foreground">{t.walkthruism.publisherLabel} → </span>
              {graph.publishers.map((n, i) => (
                <span key={n.id}>
                  {i > 0 ? ", " : ""}
                  {n.href ? (
                    <Link
                      to="/walkthruism/games"
                      search={{ q: n.label } as never}
                      className="text-primary hover:underline"
                    >
                      {n.label}
                    </Link>
                  ) : (
                    n.label
                  )}
                </span>
              ))}
            </li>
          ) : null}
          {graph.engines.length > 0 ? (
            <li>
              <span className="text-muted-foreground">{t.walkthruism.engineLabel} → </span>
              {graph.engines.map((n) => n.label).join(", ")}
            </li>
          ) : null}
          {graph.franchise ? (
            <li>
              <span className="text-muted-foreground">Franchise → </span>
              <Link
                to="/walkthruism/games"
                search={{ q: graph.franchise.label } as never}
                className="text-primary hover:underline"
              >
                {graph.franchise.label}
              </Link>
            </li>
          ) : null}
          {graph.series ? (
            <li>
              <span className="text-muted-foreground">Series → </span>
              <Link
                to="/walkthruism/games"
                search={{ q: graph.series.label } as never}
                className="text-primary hover:underline"
              >
                {graph.series.label}
              </Link>
            </li>
          ) : null}
        </ul>
        <GameRelationBlocks byKind={graph.byKind} noRelationsNote={t.walkthruism.noRelationsNote} />
      </Section>

      <DamageCalculator gameId={game.id} gameSlug={game.slug} caps={caps} />

      <Section title={t.walkthruism.entitiesDebugHeading} className="mt-6">
        <dl className="grid gap-2 font-mono text-xs text-muted-foreground sm:grid-cols-2">
          <div>
            <dt>id</dt>
            <dd className="text-foreground">{game.id}</dd>
          </div>
          <div>
            <dt>slug</dt>
            <dd className="text-foreground">{game.slug}</dd>
          </div>
          <div>
            <dt>developerIds</dt>
            <dd className="text-foreground">{game.developerIds.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>publisherIds</dt>
            <dd className="text-foreground">{game.publisherIds.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>genreIds</dt>
            <dd className="text-foreground">{game.genreIds.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>platformIds</dt>
            <dd className="text-foreground">{game.platformIds.join(", ") || "—"}</dd>
          </div>
        </dl>
      </Section>

      {/* Previous / Next Game Navigation */}
      <nav aria-label="Game catalog navigation" className="mt-10 border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {prevGame ? (
            <Link
              to="/walkthruism/games/$slug"
              params={{ slug: prevGame.slug }}
              className="group flex flex-col text-left text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                ← {t.walkthruism.prevGame}
              </span>
              <span className="font-medium text-foreground">{prevGame.title}</span>
            </Link>
          ) : (
            <div />
          )}

          <div className="flex gap-2">
            <Link
              to="/walkthruism/games"
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {t.walkthruism.allGamesBtn}
            </Link>
            <Link
              to="/walkthruism/taxonomy"
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {t.nav.taxonomy}
            </Link>
          </div>

          {nextGame ? (
            <Link
              to="/walkthruism/games/$slug"
              params={{ slug: nextGame.slug }}
              className="group flex flex-col text-right text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                {t.walkthruism.nextGame} →
              </span>
              <span className="font-medium text-foreground">{nextGame.title}</span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </nav>
    </article>
  );
}

function Section({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-border bg-card p-5 ${className}`}>
      <h2 className="text-base font-bold tracking-tight text-foreground">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Empty() {
  return <p className="text-sm text-muted-foreground">—</p>;
}

function EntityLinks({ items }: { items: { slug: string; title: string; reason?: string }[] }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {items.map((item) => (
        <li key={item.slug}>
          <Link
            to="/walkthruism/games/$slug"
            params={{ slug: item.slug }}
            className="font-medium text-primary hover:underline"
          >
            {item.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function GameRelationBlocks({
  byKind,
  noRelationsNote,
}: {
  byKind: import("@/lib/walkthruism/db/graph").GameRelationshipGraph["byKind"];
  noRelationsNote: string;
}) {
  const labels: Record<string, string> = {
    dlc: "DLC",
    expansion: "Expansion",
    sequel: "Sequel",
    prequel: "Prequel",
    related: "Related games",
    remaster: "Remaster",
    remake: "Remake",
    "spin-off": "Spin-off",
  };
  const kinds = Object.keys(byKind) as (keyof typeof byKind)[];
  if (!kinds.length) {
    return <p className="mt-4 text-xs text-muted-foreground">{noRelationsNote}</p>;
  }
  return (
    <div className="mt-4 space-y-4">
      {kinds.map((kind) => {
        const items = byKind[kind] || [];
        if (!items.length) return null;
        return (
          <div key={kind}>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {labels[kind] || kind}
            </h3>
            <ul className="mt-1 space-y-1 text-sm">
              {items.map(({ game: g }) => (
                <li key={g.id}>
                  <Link
                    to="/walkthruism/games/$slug"
                    params={{ slug: g.slug }}
                    className="text-primary hover:underline"
                  >
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
