import type { ReactNode } from "react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getGameDetailViewWithGuides } from "@/lib/walkthruism/db/detail";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import { resolveCapabilities, activeCapabilities } from "@/lib/walkthruism/capabilities";
import { CapabilityGate } from "@/components/walkthruism/capability-gate";
import { DamageCalculator } from "@/components/walkthruism/damage-calculator";

export const Route = createFileRoute("/walkthruism/games/$slug")({
  loader: async ({ params }) => {
    const detail = await getGameDetailViewWithGuides(params.slug);
    if (!detail) throw notFound();
    return { detail };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.detail.game.title ?? "Game",
      description: loaderData?.detail.game.description ?? "",
      path: `/walkthruism/games/${loaderData?.detail.game.slug ?? ""}`,
    }),
  component: GameDetailPage,
});

function GameDetailPage() {
  const { detail } = Route.useLoaderData();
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
  } = detail;

  const gameModule = getModuleForGame(game.id) || getModuleForGame(game.slug);
  const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities } | undefined)
    ?.capabilities;
  const caps = resolveCapabilities({ explicit, module: gameModule });
  const activeCaps = activeCapabilities(caps);

  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games" className="hover:underline">
          Katalog
        </Link>
        <span aria-hidden> / </span>
        <span>{game.title}</span>
      </p>

      <h1 className="mt-2 font-serif text-5xl">{game.title}</h1>

      {alternativeTitles.length > 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Juga dikenal sebagai: {alternativeTitles.join(" · ")}
        </p>
      ) : null}

      <p className="mt-3 text-muted-foreground">
        {game.releaseYear ?? "—"}
        {game.status ? ` · ${game.status}` : ""}
        {game.rating ? ` · ${game.rating.source} ${game.rating.score}/${game.rating.scale}` : ""}
      </p>

      {game.description ? (
        <p className="mt-6 max-w-3xl text-lg text-muted-foreground">{game.description}</p>
      ) : null}

      <CapabilityGate caps={caps} require="hasCharacters">
        <p className="mt-4 text-sm">
          <Link
            to="/walkthruism/games/$slug/characters"
            params={{ slug: game.slug }}
            className="hover:underline"
          >
            Character / kit database →
          </Link>
        </p>
      </CapabilityGate>

      {(caps.hasBosses || caps.hasEnemies) ? (
        <p className="mt-2 text-sm">
          <Link
            to="/walkthruism/games/$slug/monsters"
            params={{ slug: game.slug }}
            className="hover:underline"
          >
            Monster / boss archive →
          </Link>
        </p>
      ) : null}

      {(caps.hasStages || caps.hasMaps || caps.hasLocations || caps.hasDungeons) ? (
        <p className="mt-2 text-sm">
          <Link
            to="/walkthruism/games/$slug/stages"
            params={{ slug: game.slug }}
            className="hover:underline"
          >
            Stage / map database →
          </Link>
        </p>
      ) : null}

      <p className="mt-2 text-sm">
        <Link
          to="/walkthruism/games/$slug/updates"
          params={{ slug: game.slug }}
          className="hover:underline"
        >
          Version / patch archive →
        </Link>
      </p>
      <p className="mt-2 text-sm">
        <Link
          to="/walkthruism/games/$slug/releases"
          params={{ slug: game.slug }}
          className="hover:underline"
        >
          Release tracker →
        </Link>
      </p>
      {(caps.hasCurrency || caps.hasBanners) ? (
        <p className="mt-2 text-sm">
          <Link
            to="/walkthruism/games/$slug/currency"
            params={{ slug: game.slug }}
            className="hover:underline"
          >
            Currency / pulls calculator →
          </Link>
        </p>
      ) : null}

      {activeCaps.length > 0 ? (
        <section className="mt-6 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-serif text-2xl">Sistem yang didukung</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Hanya modul yang diaktifkan untuk game ini — tanpa UI kosong untuk sistem lain.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {activeCaps.map((c) => (
              <li key={c.key} className="rounded-full bg-secondary px-3 py-1">
                {c.label}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">
          Belum ada modul entity lanjutan untuk judul ini (hanya data katalog inti).
        </p>
      )}

      <CapabilityGate caps={caps} require="hasGuides">
        {/* Guides section still rendered below when guides exist; gate documents capability */}
        <span className="sr-only">Guides capability enabled</span>
      </CapabilityGate>


      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Section title="Developer">
          {developers.length ? (
            <ul className="space-y-2 text-sm">
              {developers.map((d) => (
                <li key={d.id}>
                  <Link
                    to="/walkthruism/search"
                    search={{ q: d.name }}
                    className="hover:underline"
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

        <Section title="Publisher">
          {publishers.length ? (
            <ul className="space-y-2 text-sm">
              {publishers.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/walkthruism/search"
                    search={{ q: p.name }}
                    className="hover:underline"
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

        <Section title="Genre">
          {genres.length ? (
            <ul className="space-y-2 text-sm">
              {genres.map((g) => (
                <li key={g.id}>
                  <Link
                    to="/walkthruism/genres/$slug"
                    params={{ slug: g.slug || g.id }}
                    className="hover:underline"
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

        <Section title="Platform">
          {platforms.length ? (
            <ul className="space-y-2 text-sm">
              {platforms.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/walkthruism/platforms/$slug"
                    params={{ slug: p.slug || p.id }}
                    className="hover:underline"
                  >
                    {p.name}
                  </Link>
                  {p.family ? <span className="text-muted-foreground"> · {p.family}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Section>

        <Section title="Engine">
          {engines.length ? (
            <ul className="space-y-2 text-sm">
              {engines.map((e) => (
                <li key={e.id}>
                  <Link to="/walkthruism/games" search={{ q: e.name }} className="hover:underline">
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Belum tercatat di dataset.</p>
          )}
        </Section>

        <Section title="Tags">
          {tags.length ? (
            <ul className="flex flex-wrap gap-2 text-sm">
              {tags.map((t) => (
                <li key={t.id}>
                  <Link
                    to="/walkthruism/games"
                    search={{ tag: t.name }}
                    className="rounded-full bg-secondary px-3 py-1 hover:underline"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Section>
      </div>

      <Section title="Rilis & status" className="mt-10">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Status</dt>
            <dd>{game.status}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Tahun</dt>
            <dd>{game.releaseYear ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Tanggal rilis</dt>
            <dd>{game.releaseDate ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Diperbarui</dt>
            <dd>{game.updatedAt ? new Date(game.updatedAt).toLocaleString("id-ID") : "—"}</dd>
          </div>
        </dl>
        {releases.length > 0 ? (
          <ul className="mt-4 space-y-1 text-sm">
            {releases.map((r) => (
              <li key={r.id} className="text-muted-foreground">
                {r.platformId ? (
                  <Link
                    to="/walkthruism/platforms/$slug"
                    params={{ slug: r.platformId }}
                    className="hover:underline"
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
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {versions.map((v) => (
              <li key={v.id}>
                {v.label}
                {v.releasedAt ? ` · ${v.releasedAt}` : ""}
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      <Section title="Rating" className="mt-6">
        {game.rating ? (
          <p className="text-sm">
            {game.rating.source}: <strong>{game.rating.score}</strong> / {game.rating.scale}
            {game.rating.voteCount != null ? ` · ${game.rating.voteCount} suara` : ""}
          </p>
        ) : (
          <Empty />
        )}
        {ageRatings.length > 0 ? (
          <ul className="mt-2 space-y-1 text-sm">
            {ageRatings.map((a, i) => (
              <li key={`${a.system}-${a.code}-${i}`}>
                {a.system}: {a.code}
                {a.descriptors?.length ? ` (${a.descriptors.join(", ")})` : ""}
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      {contentDescriptors.length > 0 ? (
        <Section title="Content descriptors" className="mt-6">
          <ul className="flex flex-wrap gap-2 text-sm">
            {contentDescriptors.map((c) => (
              <li key={c} className="rounded-full bg-secondary px-3 py-1">
                {c}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {officialLinks.length > 0 ? (
        <Section title="Tautan resmi" className="mt-6">
          <ul className="space-y-2 text-sm">
            {officialLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="hover:underline" rel="noopener noreferrer" target="_blank">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {seriesGames.length > 0 ? (
        <Section title="Series / franchise" className="mt-10">
          <EntityLinks items={seriesGames} />
        </Section>
      ) : null}

      <Section title="Game terkait (genre)" className="mt-6">
        {relatedByGenre.length ? <EntityLinks items={relatedByGenre} /> : <Empty />}
      </Section>

      <Section title="Dari developer yang sama" className="mt-6">
        {relatedByDeveloper.length ? <EntityLinks items={relatedByDeveloper} /> : <Empty />}
      </Section>

      {studios.length > 0 ? (
        <Section title="Studio" className="mt-6">
          <ul className="space-y-2 text-sm">
            {studios.map((s) => (
              <li key={s.id}>
                <Link to="/walkthruism/games" search={{ q: s.name }} className="hover:underline">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="Guides" className="mt-10">
        {guides.length ? (
          <ul className="space-y-3">
            {guides.map((g) => (
              <li key={g.slug} className="rounded-xl bg-card p-4 shadow-[var(--shadow-border)]">
                <Link
                  to="/walkthruism/guides/$slug"
                  params={{ slug: g.slug }}
                  className="font-medium hover:underline"
                >
                  {g.title}
                </Link>
                {g.summary ? <p className="mt-1 text-sm text-muted-foreground">{g.summary}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Belum ada guide untuk judul ini di arsip.</p>
        )}
      </Section>


      <Section title="Relationship graph" className="mt-10">
        <p className="mb-3 text-xs text-muted-foreground">
          Hanya edge yang ada di dataset. Tidak semua game memiliki DLC, sequel, franchise, dll.
        </p>
        <ul className="space-y-3 text-sm">
          {graph.developers.length > 0 ? (
            <li>
              <span className="text-muted-foreground">Developer → </span>
              {graph.developers.map((n, i) => (
                <span key={n.id}>
                  {i > 0 ? ", " : ""}
                  {n.href ? (
                    <Link to="/walkthruism/games" search={{ q: n.label }} className="hover:underline">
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
              <span className="text-muted-foreground">Publisher → </span>
              {graph.publishers.map((n, i) => (
                <span key={n.id}>
                  {i > 0 ? ", " : ""}
                  <Link to="/walkthruism/games" search={{ q: n.label }} className="hover:underline">
                    {n.label}
                  </Link>
                </span>
              ))}
            </li>
          ) : null}
          {graph.engines.length > 0 ? (
            <li>
              <span className="text-muted-foreground">Engine → </span>
              {graph.engines.map((n) => n.label).join(", ")}
            </li>
          ) : null}
          {graph.franchise ? (
            <li>
              <span className="text-muted-foreground">Franchise → </span>
              <Link to="/walkthruism/games" search={{ q: graph.franchise.label }} className="hover:underline">
                {graph.franchise.label}
              </Link>
            </li>
          ) : null}
          {graph.series ? (
            <li>
              <span className="text-muted-foreground">Series → </span>
              <Link to="/walkthruism/games" search={{ q: graph.series.label }} className="hover:underline">
                {graph.series.label}
              </Link>
            </li>
          ) : null}
        </ul>
        <GameRelationBlocks byKind={graph.byKind} />
      </Section>

      <DamageCalculator gameId={game.id} gameSlug={game.slug} caps={caps} />

      <Section title="Database entities" className="mt-10">
        <dl className="grid gap-2 font-mono text-xs text-muted-foreground sm:grid-cols-2">
          <div>
            <dt>id</dt>
            <dd>{game.id}</dd>
          </div>
          <div>
            <dt>slug</dt>
            <dd>{game.slug}</dd>
          </div>
          <div>
            <dt>developerIds</dt>
            <dd>{game.developerIds.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>publisherIds</dt>
            <dd>{game.publisherIds.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>genreIds</dt>
            <dd>{game.genreIds.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>platformIds</dt>
            <dd>{game.platformIds.join(", ") || "—"}</dd>
          </div>
        </dl>
      </Section>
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
    <section className={`rounded-2xl bg-card p-5 shadow-[var(--shadow-border)] ${className}`}>
      <h2 className="font-serif text-2xl">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Empty() {
  return <p className="text-sm text-muted-foreground">—</p>;
}

function EntityLinks({ items }: { items: { slug: string; title: string; reason?: string }[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {items.map((item) => (
        <li key={item.slug}>
          <Link
            to="/walkthruism/games/$slug"
            params={{ slug: item.slug }}
            className="hover:underline"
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
}: {
  byKind: import("@/lib/walkthruism/db/graph").GameRelationshipGraph["byKind"];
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
    return (
      <p className="mt-4 text-sm text-muted-foreground">
        Belum ada relasi DLC / expansion / sequel / prequel di dataset untuk judul ini.
      </p>
    );
  }
  return (
    <div className="mt-4 space-y-4">
      {kinds.map((kind) => {
        const items = byKind[kind] || [];
        if (!items.length) return null;
        return (
          <div key={kind}>
            <h3 className="text-sm font-medium">{labels[kind] || kind}</h3>
            <ul className="mt-1 space-y-1 text-sm">
              {items.map(({ game: g }) => (
                <li key={g.id}>
                  <Link
                    to="/walkthruism/games/$slug"
                    params={{ slug: g.slug }}
                    className="hover:underline"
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

