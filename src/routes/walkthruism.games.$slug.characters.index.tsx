import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { listCharactersIfCapable } from "@/lib/walkthruism/characters";
import { getModuleForGame } from "@/lib/walkthruism/universal";
import { resolveCapabilities, hasCapability } from "@/lib/walkthruism/capabilities";

export const Route = createFileRoute("/walkthruism/games/$slug/characters/")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const mod = getModuleForGame(game.id) || getModuleForGame(game.slug);
    const caps = resolveCapabilities({
      module: mod,
      explicit: (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
        ?.capabilities,
    });
    if (!hasCapability(caps, "hasCharacters")) {
      return { game, characters: [] as import("@/lib/walkthruism/characters").Character[], capable: false };
    }
    const characters = listCharactersIfCapable(game.slug);
    return { game, characters, capable: true };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game ? `Characters — ${loaderData.game.title}` : "Characters",
      description: "Character / kit roster for this title (if supported).",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/characters`,
    }),
  component: CharactersIndex,
});

function CharactersIndex() {
  const { game, characters, capable } = Route.useLoaderData();
  const { t } = useI18n();

  if (!capable) {
    return (
      <article>
        <p className="font-mono text-xs text-muted-foreground">
          <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
            {game.title}
          </Link>
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          {t.walkthruism.charactersLabel}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{t.walkthruism.moduleNotEnabledChars}</p>
      </article>
    );
  }

  return (
    <article>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        {t.walkthruism.charactersLabel}
      </h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {characters.length} {t.walkthruism.kitsCount}
      </p>
      {characters.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">{t.walkthruism.noTitlesForItem}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {characters.map((c) => (
            <li key={c.id} className="rounded-xl border border-border bg-card p-5">
              <Link
                to="/walkthruism/games/$slug/characters/$characterSlug"
                params={{ slug: game.slug, characterSlug: c.slug }}
                className="text-lg font-bold text-foreground hover:text-primary hover:underline"
              >
                {c.name}
              </Link>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {[c.rarity != null ? `Rarity ${c.rarity}` : null, c.element, c.weapon, c.class, c.role]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
