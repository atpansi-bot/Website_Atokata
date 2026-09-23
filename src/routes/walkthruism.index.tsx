import { Link, createFileRoute } from "@tanstack/react-router";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { wtStats } from "@/lib/walkthruism/functions";
import { highlightGames, recentActivity } from "@/data/walkthruism/activity-log";
import { getProject } from "@/data/projects";

const project = getProject("walkthruism")!;

export const Route = createFileRoute("/walkthruism/")({
  loader: async () => {
    const s = await wtStats();
    return {
      stats: s,
      highlights: highlightGames(6),
      activity: recentActivity(3),
    };
  },
  head: () => ({
    ...pageHead({
      title: "Walkthruism – Global Video Game Database, Guide & Interactive Archive",
      description:
        "Global Video Game Database, Guide, Archive & Interactive Analysis Platform. Taxonomy dan atribut polimorfik lintas genre.",
      path: "/walkthruism",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(createProjectJsonLd(project)),
      },
    ],
  }),
  component: WalkthruismHome,
});

function WalkthruismHome() {
  const { stats, highlights, activity } = Route.useLoaderData();

  return (
    <>
      {/* Walkthruism Shindan Header Card */}
      <div className="relative overflow-hidden rounded-3xl border-3 border-[#1e2025] bg-card p-6 shadow-[5px_6px_0px_#1e2025] md:p-8 bg-shindan-blue-grid">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-border pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-black text-sky-800 border border-sky-300">
            <span>🎮</span> GLOBAL GAME ENCYCLOPEDIA & ARCHIVE
          </span>
          <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-black text-emerald-700 border border-emerald-200">
            ONLINE ARCHIVE
          </span>
        </div>

        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-black tracking-widest text-sky-600 uppercase">
              Proyek Ekosistem Atokata
            </p>
            <h1 className="mt-1 text-3xl font-black text-foreground sm:text-5xl">
              Walkthruism
            </h1>
            <div className="mt-2 inline-block rounded-xl bg-sky-600 px-3.5 py-1 text-xs font-black text-white shadow-xs">
              全世界ゲーム大図鑑・攻略ガイド・客観的データ分析
            </div>
            <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted-foreground">
              Katalog video game lintas genre dari seluruh dunia — RPG, action, strategy, FPS, platformer,
              roguelike, dan lainnya. Modul data (karakter, tier list, kalkulator) hadir proporsional berbasis fakta katalog.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link to="/walkthruism/games" className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-90 active:scale-95">
            🔍 Cari & Filter Katalog Game
          </Link>
          <Link to="/walkthruism/guides" className="rounded-full border border-border bg-white px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95">
            📖 Panduan & Log Aktivitas
          </Link>
        </div>
      </div>

      {/* Catalog Stats */}
      <section className="mt-10" aria-labelledby="stats-heading">
        <div className="flex items-center justify-between border-b-2 border-dashed border-border pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-primary">
              METRICS
            </span>
            <h2 id="stats-heading" className="text-xl font-black text-foreground">
              Statistik Katalog Global
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">
            {stats.generatedAt ? `Pembaruan: ${new Date(stats.generatedAt).toLocaleDateString("id-ID")}` : "Real-time snapshot"}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Judul Game", value: stats.games, color: "border-sky-300 bg-sky-50/40 text-sky-900" },
            { label: "Genre Terdata", value: stats.genres, color: "border-purple-300 bg-purple-50/40 text-purple-900" },
            { label: "Platform Rilis", value: stats.platforms, color: "border-orange-300 bg-orange-50/40 text-orange-900" },
            { label: "Entri & Panduan", value: stats.guides, color: "border-emerald-300 bg-emerald-50/40 text-emerald-900" },
          ].map((item) => (
            <div key={item.label} className={`rounded-2xl border-2 p-4 shadow-2xs ${item.color}`}>
              <dt className="text-xs font-bold uppercase tracking-wider opacity-80">{item.label}</dt>
              <dd className="mt-1 font-mono text-3xl font-black tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Sorotan Game */}
      <section className="mt-12" aria-labelledby="highlights-heading">
        <div className="flex items-center justify-between border-b-2 border-dashed border-border pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-rose-600">
              HALL OF FAME
            </span>
            <h2 id="highlights-heading" className="text-xl font-black text-foreground">
              Sorotan Terpilih di Katalog
            </h2>
          </div>
          <Link to="/walkthruism/games" className="text-xs font-bold text-primary hover:underline">
            Semua game ↗
          </Link>
        </div>

        {highlights.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">
            Belum ada judul di katalog. Sorotan akan muncul setelah entri ditambahkan.
          </p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {highlights.map((g) => (
              <li
                key={g.slug}
                className="rounded-2xl border-2 border-border/80 bg-card p-4 shadow-xs transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to="/walkthruism/games/$slug"
                      params={{ slug: g.slug }}
                      className="text-base font-black text-foreground hover:text-primary transition-colors"
                    >
                      {g.title}
                    </Link>
                    {g.metacritic != null ? (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-black text-emerald-800 border border-emerald-300">
                        MC {g.metacritic}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground font-medium">
                    {g.developer} · Rilis {g.release_year}
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-dashed border-border/60 flex items-center justify-between text-xs font-bold text-primary">
                  <span>Lihat arsip game</span>
                  <span>→</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Log Aktivitas */}
      <section className="mt-12" aria-labelledby="log-heading">
        <div className="flex items-center justify-between border-b-2 border-dashed border-border pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-600">
              CHANGELOG
            </span>
            <h2 id="log-heading" className="text-xl font-black text-foreground">
              Aktivitas Pembaruan Terkini
            </h2>
          </div>
          <Link to="/walkthruism/guides" className="text-xs font-bold text-primary hover:underline">
            Semua catatan ↗
          </Link>
        </div>

        <ul className="mt-5 space-y-3">
          {activity.map((entry) => (
            <li key={entry.id} className="rounded-2xl border border-border bg-white p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-foreground">
                  {entry.kind}
                </span>
                <span>
                  {new Date(entry.at).toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
              {entry.href?.startsWith("/walkthruism/games/") && entry.gameSlug ? (
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: entry.gameSlug }}
                  className="mt-2 block text-sm font-black text-foreground hover:text-primary transition-colors"
                >
                  {entry.title}
                </Link>
              ) : (
                <p className="mt-2 text-sm font-black text-foreground">{entry.title}</p>
              )}
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{entry.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
