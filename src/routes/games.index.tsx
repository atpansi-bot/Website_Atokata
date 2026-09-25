import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { rankingCategories, games } from "@/data/games";
import { overallRanking } from "@/lib/games/ranking";
import { pageHead } from "@/lib/seo";
import { ecosystemAbsolute } from "@/data/site";

export const Route = createFileRoute("/games/")({
  validateSearch: (s: Record<string, unknown>): {
    q?: string;
    genre?: string;
    platform?: string;
    sort?: string;
  } => ({
    q: typeof s.q === "string" ? s.q : undefined,
    genre: typeof s.genre === "string" ? s.genre : undefined,
    platform: typeof s.platform === "string" ? s.platform : undefined,
    sort: typeof s.sort === "string" ? s.sort : undefined,
  }),
  head: () =>
    pageHead({
      title: "Game",
      description: "Preferensi game Atokata: enam kategori penilaian dan ranking yang tersimpan sebagai dataset.",
      path: "/games",
    }),
  component: GamesIndex,
});

function GamesIndex() {
  const overall = overallRanking();
  const search = Route.useSearch();
  const wantsCatalog = Boolean(search.q || search.genre || search.platform);
  const catalogUrl = (() => {
    const p = new URLSearchParams();
    if (search.q) p.set("q", search.q);
    if (search.genre) p.set("genre", search.genre);
    if (search.platform) p.set("platform", search.platform);
    if (search.sort) p.set("sort", search.sort);
    const qs = p.toString();
    return `${ecosystemAbsolute("walkthruism", "/games")}${qs ? `?${qs}` : ""}`;
  })();

  return (
    <>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Game" }]} />
      <PageHeader
        eyebrow="Gaming"
        title="Preferensi, bukan daftar favorit"
        description="Sembilan judul dinilai di enam kategori. Gameplay lebih diutamakan daripada mutu teknis."
      />
      {wantsCatalog ? (
        <div className="mb-6 rounded-2xl border border-border bg-card p-4 text-sm shadow-[var(--shadow-border)]">
          <p>
            Parameter pencarian katalog (<code className="text-xs">q</code>, genre, platform) mengarah ke{" "}
            <strong>Walkthruism</strong>, database game global — bukan ranking pribadi di halaman ini.
          </p>
          <p className="mt-2">
            <a href={catalogUrl} className="font-medium text-primary underline">
              Buka hasil di Walkthruism
            </a>
          </p>
        </div>
      ) : (
        <p className="mb-4 text-sm text-muted-foreground">
          Cari di database global:{" "}
          <a href={ecosystemAbsolute("walkthruism", "/games")} className="underline">
            walkthruism.atokata.my.id/games
          </a>
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Link to="/games/rankings" className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-90 active:scale-95">
          ★ Ranking Lengkap
        </Link>
        <Link to="/games/preferences" className="rounded-full border border-border bg-white px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95">
          ◎ Preferensi Matriks
        </Link>
        <Link to="/games/categories" className="rounded-full border border-border bg-white px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95">
          ✦ 6 Kategori Penilaian
        </Link>
        <a
          href={ecosystemAbsolute("walkthruism", "/games")}
          className="rounded-full border border-sky-300 bg-sky-50 px-5 py-2 text-xs font-bold text-sky-900 shadow-2xs hover:bg-sky-100 active:scale-95"
        >
          🎮 Katalog Global Walkthruism ↗
        </a>
      </div>

      <div className="mt-8 rounded-3xl border-3 border-[#1e2025] bg-card p-6 shadow-[4px_5px_0px_#1e2025]">
        <div className="flex items-center justify-between border-b-2 border-dashed border-border pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-primary">
              BORDA WEIGHTED LEADERBOARD
            </span>
            <h2 className="text-xl font-black text-foreground">Hasil Ranking Game Keseluruhan</h2>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-900 border border-amber-200">
            {games.length} Judul Dinilai
          </span>
        </div>

        <ol className="mt-4 space-y-2.5">
          {overall.map((game, index) => {
            const isTop3 = index < 3;
            const medal = index === 0 ? "🥇 #1" : index === 1 ? "🥈 #2" : index === 2 ? "🥉 #3" : `#${index + 1}`;
            return (
              <li
                key={game.slug}
                className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 transition-all hover:border-primary/60 ${
                  isTop3 ? "border-amber-300 bg-amber-50/40 shadow-xs" : "border-border/80 bg-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`rounded-xl px-2.5 py-1 text-xs font-black ${
                    index === 0 ? "bg-amber-400 text-amber-950" : index === 1 ? "bg-slate-200 text-slate-800" : index === 2 ? "bg-amber-100 text-amber-900" : "bg-muted text-muted-foreground"
                  }`}>
                    {medal}
                  </span>
                  <Link
                    to="/games/$slug"
                    params={{ slug: game.slug }}
                    className="font-bold text-foreground hover:text-primary transition-colors text-sm"
                  >
                    {game.title}
                  </Link>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white px-3 py-1 font-mono text-xs font-black text-foreground border border-border shadow-2xs">
                    {game.total} pt
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 rounded-2xl border border-border/80 bg-muted/30 p-4 text-xs">
          <p className="font-bold text-foreground">💡 Metode Penilaian Borda:</p>
          <p className="mt-1 text-muted-foreground leading-relaxed">
            Skor dihitung dari akumulasi posisi peringkat preferensi terbobot pada {rankingCategories.length} kategori utama (Gameplay, Cerita, Suasana, Visual, Musik, dan Retensi).
          </p>
        </div>
      </div>
    </>
  );
}
