import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { CategoryBars } from "@/components/games/category-chart";
import { games, getGame, rankingCategories } from "@/data/games";
import { overallRanking, scoreGame } from "@/lib/games/ranking";
import { pageHead } from "@/lib/seo";
import type { GameSlug } from "@/data/games";

export const Route = createFileRoute("/games/$slug")({
  loader: ({ params }) => {
    const game = getGame(params.slug);
    if (!game) throw notFound();
    return { game };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game.title ?? "Game",
      description: loaderData?.game.note ?? "",
      path: `/games/${loaderData?.game.slug ?? ""}`,
    }),
  component: GameDetail,
});

function GameDetail() {
  const { game } = Route.useLoaderData();
  const score = scoreGame(game.slug);
  const overall = overallRanking();
  const overallRank = overall.findIndex((item) => item.slug === game.slug) + 1;
  const others = games.filter((item) => item.slug !== game.slug);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Beranda", to: "/" },
          { label: "Game", to: "/games" },
          { label: game.title },
        ]}
      />
      <PageHeader
        eyebrow={`${game.studio} · ${game.year}`}
        title={game.title}
        description={game.note}
      />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-serif text-2xl">Peringkat per kategori</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Keseluruhan #{overallRank} dari {games.length}, skor berbobot {score.total}.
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
        <aside className="grid gap-4">
          <section className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
            <h2 className="font-serif text-2xl">Platform</h2>
            <p className="mt-2 text-sm text-muted-foreground">{game.platforms.join(", ")}</p>
          </section>
          <section className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
            <h2 className="font-serif text-2xl">Bandingkan dengan</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {others.map((item) => (
                <li key={item.slug}>
                  <Link
                    to="/games/rankings"
                    search={{ a: game.slug, b: item.slug }}
                    className="hover:underline"
                  >
                    vs {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
