import { Link, createFileRoute, notFound } from "@tanstack/react-router";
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

  if (!capable) {
    return (
      <article>
        <p className="text-xs text-muted-foreground">
          <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
            {game.title}
          </Link>
        </p>
        <h1 className="mt-2 font-serif text-4xl">Characters</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Judul ini tidak mengaktifkan sistem karakter. Tidak ada roster kosong yang ditampilkan sebagai
          fitur.
        </p>
      </article>
    );
  }

  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-4xl">Characters</h1>
      <p className="mt-2 text-sm text-muted-foreground">{characters.length} kit dalam dataset.</p>
      {characters.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Modul karakter aktif, tetapi belum ada baris data di source/characters.json.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {characters.map((c) => (
            <li key={c.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <Link
                to="/walkthruism/games/$slug/characters/$characterSlug"
                params={{ slug: game.slug, characterSlug: c.slug }}
                className="font-serif text-2xl hover:underline"
              >
                {c.name}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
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
