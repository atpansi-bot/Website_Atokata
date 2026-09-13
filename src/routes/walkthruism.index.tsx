import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { wtStats } from "@/lib/walkthruism/functions";
import { highlightGames, recentActivity } from "@/data/walkthruism/activity-log";

export const Route = createFileRoute("/walkthruism/")({
  loader: async () => {
    const s = await wtStats();
    return {
      stats: s,
      highlights: highlightGames(6),
      activity: recentActivity(3),
    };
  },
  head: () =>
    pageHead({
      title: "Walkthruism",
      description:
        "Global Video Game Database, Guide, Archive & Interactive Analysis Platform.",
      path: "/walkthruism",
    }),
  component: WalkthruismHome,
});

function WalkthruismHome() {
  const { stats, highlights, activity } = Route.useLoaderData();

  return (
    <>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Walkthruism</p>
      <h1 className="mt-2 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">
        Global Video Game Database, Guide, Archive & Interactive Analysis
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Katalog video game lintas genre dari seluruh dunia — RPG, action, strategy, FPS, platformer,
        roguelike, dan lainnya. Bukan portal khusus gacha, anime, atau mobile. Modul data (karakter,
        banner, kalkulator) hanya muncul jika relevan untuk judul tersebut.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/walkthruism/games" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
          Cari & filter game
        </Link>
        <Link to="/walkthruism/guides" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Panduan
        </Link>
      </div>

      <section className="mt-14" aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="font-serif text-3xl">
          Statistik katalog
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Angka mengikuti data katalog.
          {stats.generatedAt ? ` Terakhir digenerate ${new Date(stats.generatedAt).toLocaleString("id-ID")}.` : null}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Game", value: stats.games },
            { label: "Genre", value: stats.genres },
            { label: "Platform", value: stats.platforms },
            { label: "Entri terkait", value: stats.guides },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 font-serif text-3xl tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-14" aria-labelledby="highlights-heading">
        <h2 id="highlights-heading" className="font-serif text-3xl">
          Sorotan di katalog
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Judul berperingkat tinggi di katalog.
        </p>
        {highlights.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">
            Belum ada judul di katalog. Sorotan akan muncul setelah entri ditambahkan.
          </p>
        ) : (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {highlights.map((g) => (
              <li key={g.slug} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]">
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: g.slug }}
                  className="font-medium hover:underline"
                >
                  {g.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  {g.developer}
                  {g.metacritic != null ? ` · Metacritic ${g.metacritic}` : ""}
                  {` · ${g.release_year}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14" aria-labelledby="log-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="log-heading" className="font-serif text-3xl">
            Log terbaru
          </h2>
          <Link to="/walkthruism/guides" className="text-sm text-muted-foreground hover:underline">
            Semua log
          </Link>
        </div>
        <ul className="mt-6 space-y-3">
          {activity.map((entry) => (
            <li key={entry.id} className="rounded-xl border border-border bg-card/50 p-4">
              <p className="text-xs tabular-nums text-muted-foreground">
                {new Date(entry.at).toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
                {" · "}
                {entry.kind}
              </p>
              {entry.href?.startsWith("/walkthruism/games/") && entry.gameSlug ? (
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: entry.gameSlug }}
                  className="mt-1 block font-medium hover:underline"
                >
                  {entry.title}
                </Link>
              ) : (
                <p className="mt-1 font-medium">{entry.title}</p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">{entry.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
