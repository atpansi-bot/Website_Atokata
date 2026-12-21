import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { WikimediaMediaCarousel } from "@/components/walkthruism/wikimedia-media-carousel";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { getCharacter, listCharactersForGame } from "@/lib/walkthruism/characters";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import { resolveCapabilities, hasCapability } from "@/lib/walkthruism/capabilities";
import { gameModuleRegistry } from "@/lib/walkthruism/modules/game-module";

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

    let character = getCharacter(params.slug, params.characterSlug);
    const gameMod = gameModuleRegistry.get(params.slug);

    if (!character && gameMod?.entities?.characters) {
      const match = gameMod.entities.characters.find(
        (c) => c.slug === params.characterSlug || c.id === params.characterSlug,
      );
      if (match) {
        character = {
          id: match.id,
          slug: match.slug,
          name: match.name,
          gameId: game.id,
          gameSlug: game.slug,
          role: match.role,
          element: match.element,
          weapon: match.weapon,
          weapons: match.weapons,
          materials: match.materials,
          bosses: match.bosses,
          guides: match.guides,
          builds: match.builds,
          summary: `Character in ${game.title}`,
        } as any;
      }
    }

    if (!character) throw notFound();

    const allChars = listCharactersForGame(params.slug);
    const currentIndex = allChars.findIndex((c) => c.slug === character?.slug);
    const prevCharacter = currentIndex > 0 ? allChars[currentIndex - 1] : null;
    const nextCharacter = currentIndex < allChars.length - 1 ? allChars[currentIndex + 1] : null;

    const moduleChar = gameMod?.entities?.characters?.find((c) => c.slug === character?.slug);
    const weaponsList = (character as any).weapons || moduleChar?.weapons || [];
    const materialsList = (character as any).materials || moduleChar?.materials || [];
    const bossesList = (character as any).bosses || moduleChar?.bosses || [];
    const guidesList = (character as any).guides || moduleChar?.guides || [];
    const buildsList = (character as any).builds || moduleChar?.builds || [];

    return {
      game,
      character,
      prevCharacter,
      nextCharacter,
      weaponsList,
      materialsList,
      bossesList,
      guidesList,
      buildsList,
    };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.character
        ? `${loaderData.character.name} — ${loaderData.game.title}`
        : "Character",
      description:
        loaderData?.character.summary ||
        `${loaderData?.character.name ?? "Character"} archive in ${loaderData?.game.title ?? "Game"}.`,
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/characters/${loaderData?.character.slug ?? ""}`,
    }),
  component: CharacterDetail,
});

function CharacterDetail() {
  const {
    game,
    character: c,
    prevCharacter,
    nextCharacter,
    weaponsList,
    materialsList,
    bossesList,
    guidesList,
    buildsList,
  } = Route.useLoaderData();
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
            <Link to="/walkthruism/games/$slug/characters" params={{ slug: game.slug }} className="hover:underline">
              {t.walkthruism.charactersLabel}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">{c.name}</li>
        </ol>
      </nav>

      <div>
        <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
          {c.role || t.walkthruism.charactersLabel}
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {c.name}
        </h1>
        <p className="mt-2 font-mono text-xs text-muted-foreground">
          {[c.rarity != null ? `Rarity ${c.rarity}★` : null, c.element, c.weapon, c.class, c.role]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {c.summary ? (
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">{c.summary}</p>
        ) : null}
      </div>

      <WikimediaMediaCarousel searchTerm={c.name + " " + game.title} entityLabel={c.name} lang={lang} />

      {buildsList.length > 0 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.buildsHeading}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {buildsList.map((b: any, idx: number) => (
              <div key={idx} className="rounded-lg border border-border bg-background p-4">
                <h3 className="text-sm font-bold text-foreground">{b.name}</h3>
                <p className="mt-1 font-mono text-xs text-primary">
                  {b.role} · {b.weapon}
                </p>
                {b.notes ? <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{b.notes}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {weaponsList.length > 0 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.weaponsMatchHeading}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {t.walkthruism.weaponsMatchDesc} {c.name}
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {weaponsList.map((w: any) => (
              <li key={w.slug}>
                <Link
                  to="/walkthruism/games/$slug/weapons/$weaponSlug"
                  params={{ slug: game.slug, weaponSlug: w.slug }}
                  className="group flex items-center justify-between rounded-lg border border-border bg-background p-3 transition-colors hover:border-primary/50"
                >
                  <span className="text-sm font-medium text-foreground group-hover:underline">{w.name}</span>
                  <span className="font-mono text-xs text-primary">{t.walkthruism.weaponDetailLink} →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {materialsList.length > 0 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.materialsHeading}</h2>
          <ul className="mt-4 divide-y divide-border text-sm">
            {materialsList.map((m: any, idx: number) => (
              <li key={idx} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-medium text-foreground">{m.name}</span>
                  {m.purpose ? <p className="text-xs text-muted-foreground">{m.purpose}</p> : null}
                </div>
                {m.quantity != null ? (
                  <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-xs font-semibold tabular-nums">
                    ×{m.quantity}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {bossesList.length > 0 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.bossCountersHeading}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{t.walkthruism.bossCountersDesc}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {bossesList.map((b: any) => (
              <Link
                key={b.slug}
                to="/walkthruism/games/$slug/monsters/$monsterSlug"
                params={{ slug: game.slug, monsterSlug: b.slug }}
                className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                {b.name} →
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {guidesList.length > 0 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-foreground">{t.walkthruism.guidesHeading}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {guidesList.map((g: any) => (
              <li key={g.slug}>
                <Link
                  to="/walkthruism/guides/$slug"
                  params={{ slug: g.slug }}
                  className="font-medium text-primary hover:underline"
                >
                  {g.title} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav aria-label="Character navigation" className="border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {prevCharacter ? (
            <Link
              to="/walkthruism/games/$slug/characters/$characterSlug"
              params={{ slug: game.slug, characterSlug: prevCharacter.slug }}
              className="group flex flex-col text-left text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                ← {t.walkthruism.prevCharacter}
              </span>
              <span className="font-medium text-foreground">{prevCharacter.name}</span>
            </Link>
          ) : (
            <div />
          )}

          <div className="flex gap-2">
            <Link
              to="/walkthruism/games/$slug/characters"
              params={{ slug: game.slug }}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {t.walkthruism.allCharactersBtn}
            </Link>
            <Link
              to="/walkthruism/games/$slug"
              params={{ slug: game.slug }}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {game.title}
            </Link>
          </div>

          {nextCharacter ? (
            <Link
              to="/walkthruism/games/$slug/characters/$characterSlug"
              params={{ slug: game.slug, characterSlug: nextCharacter.slug }}
              className="group flex flex-col text-right text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground group-hover:underline">
                {t.walkthruism.nextCharacter} →
              </span>
              <span className="font-medium text-foreground">{nextCharacter.name}</span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </nav>
    </article>
  );
}
