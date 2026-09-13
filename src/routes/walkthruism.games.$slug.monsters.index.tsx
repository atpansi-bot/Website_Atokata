import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { gameHasMonsterArchive, listMonstersIfCapable } from "@/lib/walkthruism/monsters";

export const Route = createFileRoute("/walkthruism/games/$slug/monsters/")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
      ?.capabilities;
    const capable = gameHasMonsterArchive(game.slug, explicit);
    const monsters = capable ? listMonstersIfCapable(game.slug, explicit) : [];
    return { game, monsters, capable };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game ? `Monsters — ${loaderData.game.title}` : "Monsters",
      description: "Monster / boss archive for this title when the enemy system is enabled.",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/monsters`,
    }),
  component: MonstersIndex,
});

function MonstersIndex() {
  const { game, monsters, capable } = Route.useLoaderData();

  if (!capable) {
    return (
      <article>
        <p className="text-xs text-muted-foreground">
          <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
            {game.title}
          </Link>
        </p>
        <h1 className="mt-2 font-serif text-4xl">Monsters / Bosses</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Judul ini tidak mengaktifkan sistem enemy/boss. Arsip tidak ditampilkan sebagai fitur kosong.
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
      <h1 className="mt-2 font-serif text-4xl">Monsters / Bosses</h1>
      <p className="mt-2 text-sm text-muted-foreground">{monsters.length} entri dalam dataset.</p>
      {monsters.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Modul enemy/boss aktif, tetapi belum ada baris di source/monsters.json.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {monsters.map((m) => (
            <li key={m.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <Link
                to="/walkthruism/games/$slug/monsters/$monsterSlug"
                params={{ slug: game.slug, monsterSlug: m.slug }}
                className="font-serif text-2xl hover:underline"
              >
                {m.name}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
                {[m.type, m.category, m.phases?.length ? `${m.phases.length} phases` : null]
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
