import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { CategoryBars } from "@/components/games/category-chart";
import { games, getGame, localizeGame, rankingCategories, type GameSlug } from "@/data/games";
import { overallRanking, scoreGame } from "@/lib/games/ranking";
import { getResolvedGame } from "@/lib/games/entities";
import { gameDetailHead } from "@/lib/seo";
import { getEntityLegalMetadata } from "@/data/attribution";
import { ExportModal, LegalAttributionCard } from "@/components/common";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { ArrowLeft, ArrowRight, BookOpen, Layers, Sparkles, Building2, Download } from "lucide-react";

export const Route = createFileRoute("/games/$slug")({
  loader: ({ params }) => {
    const game = getGame(params.slug);
    if (!game) throw notFound();

    const resolved = getResolvedGame(params.slug);
    const score = scoreGame(game.slug);
    const overall = overallRanking();
    const overallRank = overall.findIndex((item) => item.slug === game.slug) + 1;

    const currentIndex = games.findIndex((item) => item.slug === game.slug);
    const prevGame = currentIndex > 0 ? games[currentIndex - 1] : null;
    const nextGame = currentIndex < games.length - 1 ? games[currentIndex + 1] : null;

    return { game, resolved, score, overallRank, prevGame, nextGame };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.game) return { meta: [] };
    const { game, score } = loaderData;
    return gameDetailHead({
      title: game.title,
      slug: game.slug,
      description: `${game.title} by ${game.studio} (${game.year}). ${game.noteEn}`,
      year: game.year,
      studio: game.studio,
      developer: game.studio,
      platforms: game.platforms,
      rating: { score: score.total, scale: 100 },
      siteSubdomain: "main",
    });
  },
  component: GameDetail,
});

function GameDetail() {
  const { game: rawGame, resolved, score, overallRank, prevGame, nextGame } = Route.useLoaderData();
  const { lang, t } = useI18n();
  const game = localizeGame(rawGame, lang);
  const [exportOpen, setExportOpen] = useState(false);
  const others = games.filter((item) => item.slug !== game.slug);

  const legalMeta = getEntityLegalMetadata(game.slug, "game");

  const relatedGames = resolved?.relatedGames || [];
  const guides = resolved?.guides || [];
  const updates = resolved?.updates || [];
  const dlc = resolved?.dlc || [];
  const developers = resolved?.developers || [{ slug: game.studio.toLowerCase().replace(/\s+/g, "-"), name: game.studio }];
  const publishers = resolved?.publishers || [{ slug: game.studio.toLowerCase().replace(/\s+/g, "-"), name: game.studio }];
  const characters = resolved?.characters || [];
  const bosses = resolved?.bosses || [];
  const weapons = resolved?.weapons || [];

  return (
    <article className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: t.nav.home, to: "/" },
            { label: t.nav.games, to: "/games" },
            { label: game.title },
          ]}
        />
        <button
          type="button"
          onClick={() => setExportOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary active:scale-95 transition-all"
        >
          <Download className="h-3.5 w-3.5 text-primary" />
          {resolveLocalized(lang, "Export Game Summary", "Ekspor Ringkasan Game")}
        </button>
      </div>

      <PageHeader
        eyebrow={`${game.studio} · ${game.year}`}
        title={game.title}
        description={game.displayNote}
      />

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              {resolveLocalized(lang, "Category Placements", "Peringkat per Kategori")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {resolveLocalized(
                lang,
                `Overall #${overallRank} of ${games.length}, weighted score ${score.total}.`,
                `Keseluruhan #${overallRank} dari ${games.length}, skor berbobot ${score.total}.`,
              )}
            </p>
            <div className="mt-5">
              <CategoryBars slug={game.slug as GameSlug} />
            </div>
            <ul className="mt-6 grid gap-2 text-sm">
              {rankingCategories.map((category) => (
                <li key={category.id} className="flex justify-between gap-3">
                  <span>{category.name}</span>
                  <span className="font-mono tabular-nums">#{score.ranks[category.id]}</span>
                </li>
              ))}
            </ul>
          </section>

          {guides.length > 0 && (
            <section className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.guidesButton}</h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {resolveLocalized(
                  lang,
                  `Reference notes covering mechanics and exploration in ${game.title}.`,
                  `Catatan panduan mengenai mekanik dan eksplorasi di ${game.title}.`,
                )}
              </p>
              <ul className="mt-4 divide-y divide-border/70">
                {guides.map((g) => (
                  <li key={g.slug} className="py-3">
                    <Link
                      to="/walkthruism/guides/$slug"
                      params={{ slug: g.slug }}
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {g.title}
                    </Link>
                    {g.summary && (
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{g.summary}</p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(characters.length > 0 || bosses.length > 0 || weapons.length > 0) && (
            <section className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  {resolveLocalized(lang, "Archive Modules", "Modul Arsip")}
                </h2>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {characters.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t.walkthruism.charactersLabel}
                    </h3>
                    <ul className="mt-2 space-y-1 text-sm">
                      {characters.map((c) => (
                        <li key={c.slug}>
                          <Link
                            to="/walkthruism/games/$slug/characters/$characterSlug"
                            params={{ slug: game.slug, characterSlug: c.slug }}
                            className="text-primary hover:underline"
                          >
                            {c.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {bosses.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t.walkthruism.monstersLabel}
                    </h3>
                    <ul className="mt-2 space-y-1 text-sm">
                      {bosses.map((b) => (
                        <li key={b.slug}>
                          <Link
                            to="/walkthruism/games/$slug/monsters/$monsterSlug"
                            params={{ slug: game.slug, monsterSlug: b.slug }}
                            className="text-primary hover:underline"
                          >
                            {b.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {weapons.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t.walkthruism.weaponsLabel}
                    </h3>
                    <ul className="mt-2 space-y-1 text-sm">
                      {weapons.map((w) => (
                        <li key={w.slug}>
                          <Link
                            to="/walkthruism/games/$slug/weapons/$weaponSlug"
                            params={{ slug: game.slug, weaponSlug: w.slug }}
                            className="text-primary hover:underline"
                          >
                            {w.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {(updates.length > 0 || dlc.length > 0) && (
            <section className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  {resolveLocalized(lang, "Updates & DLC", "Pembaruan & DLC")}
                </h2>
              </div>
              {updates.length > 0 && (
                <div className="mt-3">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    {t.walkthruism.updatesAndPatchesLabel}
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {updates.map((u) => (
                      <li key={u.slug} className="flex justify-between gap-3 text-muted-foreground">
                        <span>{u.title}</span>
                        {u.date && <span className="font-mono text-xs tabular-nums">{u.date}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {dlc.length > 0 && (
                <div className="mt-4 border-t border-border/70 pt-3">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    {t.walkthruism.dlcLabel}
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {dlc.map((d) => (
                      <li key={d.slug} className="flex justify-between gap-3 text-muted-foreground">
                        <span>{d.title}</span>
                        {d.releaseDate && <span className="font-mono text-xs tabular-nums">{d.releaseDate}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                {resolveLocalized(lang, "Developer & Publisher", "Pengembang & Penerbit")}
              </h2>
            </div>
            <div className="mt-3 space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">{t.walkthruism.developerLabel}: </span>
                <span className="font-medium text-foreground">{developers.map((d) => d.name).join(", ")}</span>
              </div>
              <div>
                <span className="text-muted-foreground">{t.walkthruism.publisherLabel}: </span>
                <span className="font-medium text-foreground">{publishers.map((p) => p.name).join(", ")}</span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold tracking-tight text-foreground">{t.nav.platforms}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{game.platforms.join(", ")}</p>
          </section>

          {relatedGames.length > 0 && (
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                {resolveLocalized(lang, "Related Titles", "Game Terkait")}
              </h2>
              <ul className="mt-3 grid gap-2 text-sm">
                {relatedGames.map((item) => (
                  <li key={item.slug}>
                    <Link
                      to="/games/$slug"
                      params={{ slug: item.slug }}
                      className="text-primary hover:underline flex justify-between gap-2"
                    >
                      <span>{item.title}</span>
                      {item.reason && <span className="text-xs text-muted-foreground">{item.reason}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              {resolveLocalized(lang, "Compare With", "Bandingkan Dengan")}
            </h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {others.slice(0, 6).map((item) => (
                <li key={item.slug}>
                  <Link
                    to="/games/rankings"
                    search={{ a: game.slug, b: item.slug }}
                    className="hover:underline text-muted-foreground hover:text-foreground"
                  >
                    vs {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <LegalAttributionCard metadata={legalMeta} />

      <nav aria-label="Game pagination" className="flex items-center justify-between border-t border-border/40 pt-6">
        {prevGame ? (
          <Link
            to="/games/$slug"
            params={{ slug: prevGame.slug }}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>
              <span className="block text-xs uppercase text-muted-foreground/80">
                {resolveLocalized(lang, "Previous", "Sebelumnya")}
              </span>
              {prevGame.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
        {nextGame ? (
          <Link
            to="/games/$slug"
            params={{ slug: nextGame.slug }}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground group text-right"
          >
            <span>
              <span className="block text-xs uppercase text-muted-foreground/80">
                {resolveLocalized(lang, "Next", "Selanjutnya")}
              </span>
              {nextGame.title}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        ) : (
          <div />
        )}
      </nav>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        payload={{
          kind: "game",
          title: game.title,
          year: game.year,
          developer: game.studio,
          publisher: game.studio,
          platforms: game.platforms,
          genres: rankingCategories.map((c) => c.name),
          rating: score.total,
          summary: game.displayNote,
          highlights: rankingCategories.slice(0, 3).map((c) => `${c.name}: #${score.ranks[c.id]}`),
          copyrightHolder: legalMeta.copyrightHolder,
          source: legalMeta.sourceAttribution.source,
        }}
      />
    </article>
  );
}
