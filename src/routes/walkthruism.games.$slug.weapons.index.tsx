import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { listWeaponsForGame } from "@/lib/walkthruism/weapons";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/walkthruism/games/$slug/weapons/")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const weapons = listWeaponsForGame(params.slug);
    return { game, weapons };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game ? `Weapons — ${loaderData.game.title}` : "Weapons",
      description: `Weapons, stats, scaling, and passive notes for ${loaderData?.game.title ?? "Game"}.`,
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/weapons`,
    }),
  component: WeaponsIndex,
});

function WeaponsIndex() {
  const { game, weapons } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <article className="space-y-6">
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
          <li className="font-medium text-foreground">{t.walkthruism.weaponsLabel}</li>
        </ol>
      </nav>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {t.walkthruism.weaponsLabel}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t.walkthruism.weaponsIndexDesc} ({game.title})
        </p>
      </div>

      {weapons.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {weapons.map((w) => (
            <Link
              key={w.slug}
              to="/walkthruism/games/$slug/weapons/$weaponSlug"
              params={{ slug: game.slug, weaponSlug: w.slug }}
              className="group block rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-foreground group-hover:text-primary group-hover:underline">
                    {w.name}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {w.type} · {w.rarity || "Standard"}
                  </p>
                </div>
                {w.baseAttack != null ? (
                  <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-xs font-semibold tabular-nums">
                    ATK {w.baseAttack}
                  </span>
                ) : null}
              </div>
              {w.passiveDescription ? (
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  <strong className="text-foreground">{w.passiveName}:</strong> {w.passiveDescription}
                </p>
              ) : null}
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          <p>{t.walkthruism.noWeaponsYet}</p>
          <Link
            to="/walkthruism/games/$slug"
            params={{ slug: game.slug }}
            className="mt-3 inline-block font-mono text-xs text-primary hover:underline"
          >
            ← {t.walkthruism.backToGameSummary}
          </Link>
        </div>
      )}

      <footer className="mt-8 flex items-center justify-between border-t border-border pt-6 font-mono text-xs">
        <Link
          to="/walkthruism/games/$slug"
          params={{ slug: game.slug }}
          className="text-primary hover:underline"
        >
          ← {game.title}
        </Link>
        <Link
          to="/walkthruism/games/$slug/characters"
          params={{ slug: game.slug }}
          className="text-primary hover:underline"
        >
          {t.walkthruism.viewRosterBtn} →
        </Link>
      </footer>
    </article>
  );
}
