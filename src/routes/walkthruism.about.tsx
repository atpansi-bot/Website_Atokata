import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { wtListGenres, wtStats } from "@/lib/walkthruism/functions";
import { ShieldCheck, AlertTriangle, Clock } from "lucide-react";

export const Route = createFileRoute("/walkthruism/about")({
  loader: async () => {
    const [stats, genres] = await Promise.all([wtStats(), wtListGenres()]);
    return { stats, genres };
  },
  head: () =>
    pageHead({
      title: "Tentang Walkthruism",
      description:
        "Global Video Game Database, Guide, Archive & Interactive Analysis Platform — taxonomy dan skema polimorfik.",
      path: "/walkthruism/about",
    }),
  component: AboutPage,
});

function AboutPage() {
  const { stats, genres } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs uppercase tracking-wider text-muted-foreground">Identitas produk</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">Walkthruism</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Global Video Game Database, Guide, Archive &amp; Interactive Analysis Platform
      </p>
      <p className="mt-6 max-w-2xl text-muted-foreground">
        Domain:{" "}
        <a href="https://walkthruism.atokata.my.id" className="underline">
          https://walkthruism.atokata.my.id
        </a>
        . Platform pengetahuan video game global — bukan portal khusus gacha, RPG, anime, atau mobile.
      </p>

      <section className="mt-10 max-w-2xl space-y-4 text-muted-foreground">
        <h2 className="font-serif text-2xl text-foreground">Cakupan genre</h2>
        <p>
          Taxonomy mencakup Action, Adventure, Strategy, Simulation, MMORPG, MOBA, FPS, TPS, Fighting,
          Racing, Sports, Horror, Survival, Sandbox, Platformer, Puzzle, Rhythm, Roguelike, Roguelite,
          Visual Novel, Card, Turn-Based, RTS, Tactical, Metroidvania, Souls-like, Battle Royale,
          Extraction, Survival Horror, Dating Sim, Interactive Fiction, dan genre lain yang dapat
          ditambah lewat data — bukan hardcode UI.
        </p>
        <p>
          Skema <strong className="text-foreground">polimorfik</strong>: atribut dan capability per judul
          bersifat sparse. Tidak semua game punya karakter, weapon tree, elemental, banner, atau stamina.
          Modul entity hanya tampil bila capability judul itu aktif dan data tersedia.
        </p>
      </section>

      <dl className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Game", stats.games],
          ["Panduan", stats.guides],
          ["Genre", stats.genres],
          ["Platform", stats.platforms],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]">
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
            <dd className="mt-2 font-serif text-3xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Freshness & Snapshot Metadata Indicator */}
      <div className="mt-6 rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          {stats.isSnapshotFallback ? (
            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
          )}
          <span className="text-sm font-medium text-foreground">
            Status Dataset:{" "}
            {stats.isSnapshotFallback
              ? "Snapshot Fallback (Sumber Offline)"
              : "Live Dataset (Tervalidasi)"}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {stats.isSnapshotFallback ? (
            <span>
              Sumber upstream sedang tidak dapat dijangkau. Platform menggunakan snapshot dataset
              tervalidasi terakhir (
              {stats.snapshotTimestamp ? new Date(stats.snapshotTimestamp).toLocaleString("id-ID") : "tersimpan"}
              ). Tidak menghasilkan data fiktif.
            </span>
          ) : (
            <span>
              Dataset aktif tervalidasi. Snapshot integritas tersimpan untuk toleransi offline.
              {stats.generatedAt && (
                <span className="inline-flex items-center gap-1 ml-1">
                  <Clock className="h-3 w-3 inline" /> {new Date(stats.generatedAt).toLocaleString("id-ID")}
                </span>
              )}
            </span>
          )}
        </p>
      </div>

      <section className="mt-12">
        <h2 className="font-serif text-2xl">Taxonomy saat ini ({genres.length})</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {genres.map((g) => (
            <li key={g.id}>
              <Link
                to="/walkthruism/genres/$slug"
                params={{ slug: g.id }}
                className="rounded-full bg-secondary px-3 py-1 text-xs hover:underline"
              >
                {g.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-10 text-sm text-muted-foreground">
        <Link to="/walkthruism/games" className="underline">
          Buka katalog
        </Link>
        {" · "}
        <Link to="/walkthruism" className="underline">
          Beranda
        </Link>
      </p>
    </>
  );
}
