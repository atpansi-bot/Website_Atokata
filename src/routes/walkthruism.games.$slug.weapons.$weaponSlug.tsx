import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { WikimediaMediaCarousel } from "@/components/walkthruism/wikimedia-media-carousel";
import { useI18n } from "@/lib/i18n";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { getWeapon, listWeaponsForGame } from "@/lib/walkthruism/weapons";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/walkthruism/games/$slug/weapons/$weaponSlug")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const weapon = getWeapon(params.slug, params.weaponSlug);
    if (!weapon) throw notFound();

    const allWeapons = listWeaponsForGame(params.slug);
    const currentIndex = allWeapons.findIndex((w) => w.slug === weapon.slug);
    const prevWeapon = currentIndex > 0 ? allWeapons[currentIndex - 1] : null;
    const nextWeapon = currentIndex < allWeapons.length - 1 ? allWeapons[currentIndex + 1] : null;

    return { game, weapon, prevWeapon, nextWeapon };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.weapon
        ? `${loaderData.weapon.name} — ${loaderData.game.title}`
        : "Weapon",
      description: loaderData?.weapon.passiveDescription || `${loaderData?.weapon.name} — ${loaderData?.game.title}.`,
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/weapons/${loaderData?.weapon.slug ?? ""}`,
    }),
  component: WeaponDetail,
});

function WeaponDetail() {
  const { game, weapon, prevWeapon, nextWeapon } = Route.useLoaderData();
  const { t, lang } = useI18n();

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
            <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
              {game.title}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/walkthruism/games/$slug/weapons" params={{ slug: game.slug }} className="hover:underline">
              {t.walkthruism.weaponsLabel}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">{weapon.name}</li>
        </ol>
      </nav>

      <div>
        <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
          {weapon.type} · {weapon.rarity || "Standard"}
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {weapon.name}
        </h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">{game.title}</p>
      </div>

      <WikimediaMediaCarousel searchTerm={weapon.name + " " + game.title} entityLabel={weapon.name} lang={lang} />

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.attributesHeading}</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-background p-3.5">
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.baseAttackLabel}</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums text-foreground">
              {weapon.baseAttack || "—"}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-background p-3.5">
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.secondaryStatLabel}</dt>
            <dd className="mt-1 font-mono text-base font-bold text-foreground">
              {weapon.secondaryStat || "Standard"}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-background p-3.5">
            <dt className="font-mono text-xs text-muted-foreground">{t.walkthruism.weaponTypeLabel}</dt>
            <dd className="mt-1 font-mono text-base font-bold text-foreground">{weapon.type}</dd>
          </div>
        </dl>

        {weapon.passiveName ? (
          <div className="mt-6 border-t border-border pt-4">
            <h3 className="text-sm font-semibold text-foreground">
              {t.walkthruism.passiveAbilityLabel}: {weapon.passiveName}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{weapon.passiveDescription}</p>
          </div>
        ) : null}
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.wieldersHeading}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{t.walkthruism.wieldersDesc}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/walkthruism/games/$slug/characters"
            params={{ slug: game.slug }}
            className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            {t.walkthruism.viewRosterBtn} →
          </Link>
          <Link
            to="/walkthruism/games/$slug/monsters"
            params={{ slug: game.slug }}
            className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            {t.walkthruism.viewBossesBtn} →
          </Link>
        </div>
      </section>

      <nav aria-label="Weapon navigation" className="border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {prevWeapon ? (
            <Link
              to="/walkthruism/games/$slug/weapons/$weaponSlug"
              params={{ slug: game.slug, weaponSlug: prevWeapon.slug }}
              className="group flex flex-col text-left text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                ← {t.walkthruism.prevWeapon}
              </span>
              <span className="font-medium text-foreground">{prevWeapon.name}</span>
            </Link>
          ) : (
            <div />
          )}

          <Link
            to="/walkthruism/games/$slug/weapons"
            params={{ slug: game.slug }}
            className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
          >
            {t.walkthruism.allWeaponsBtn}
          </Link>

          {nextWeapon ? (
            <Link
              to="/walkthruism/games/$slug/weapons/$weaponSlug"
              params={{ slug: game.slug, weaponSlug: nextWeapon.slug }}
              className="group flex flex-col text-right text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                {t.walkthruism.nextWeapon} →
              </span>
              <span className="font-medium text-foreground">{nextWeapon.name}</span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </nav>
    </article>
  );
}
