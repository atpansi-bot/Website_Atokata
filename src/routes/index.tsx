import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { EcosystemLink } from "@/components/layout/ecosystem-link";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { hobbies } from "@/data/hobbies";
import { profile } from "@/data/profile";
import { projects, statusLabel } from "@/data/projects";
import { socialPlatforms } from "@/data/social";
import { games } from "@/data/games";
import { overallRanking } from "@/lib/games/ranking";
import { pageHead, personJsonLd, websiteJsonLd } from "@/lib/seo";
import { resolveSiteVariantAsync } from "@/lib/request-site";
export const Route = createFileRoute("/")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site === "walkthruism") {
      throw redirect({ to: "/walkthruism" });
    }
    if (site === "help") {
      throw redirect({ to: "/help" });
    }
    if (site === "botforge") {
      throw redirect({ to: "/botforge" });
    }
    return { site: "main" as const };
  },
  head: () => ({
    ...pageHead({
      title: "Atokata",
      description: profile.statement,
      path: "/",
    }),
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(personJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(websiteJsonLd) },
    ],
  }),
  component: Home,
});

function Home() {
  const topGames = overallRanking().slice(0, 3);

  return (
    <SiteShell>
      {/* Top Shindan Result Card Frame */}
      <section className="relative overflow-hidden rounded-3xl border-3 border-[#1e2025] bg-white p-6 shadow-[5px_6px_0px_#1e2025] md:p-8">
        {/* Background Grid Accent */}
        <div className="pointer-events-none absolute inset-0 bg-shindan-gingham opacity-60" />

        <div className="relative z-10">
          {/* Header Score Pill */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-border/80 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-black text-rose-600 border border-rose-200">
              <span>✦</span> クリエイター適性スコア: 98%
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              100% ACTIVE
            </span>
          </div>

          {/* Main Title & Character Identity */}
          <div className="mt-6 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-xs font-extrabold tracking-widest text-primary uppercase">
                Official Portfolio & Creator Diagnosis
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-5xl">
                情熱クラフトマン・フルスタック系
              </h1>
              <div className="mt-3 inline-block rounded-xl bg-orange-500 px-4 py-1 text-sm font-black text-white shadow-xs">
                丁寧な実装力と飽くなき探究心で頼れる存在
              </div>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {profile.statement}
              </p>
            </div>

            {/* Character Quote Box */}
            <div className="rounded-2xl border-2 border-[#1e2025] bg-amber-50 p-4 shadow-[3px_3px_0px_#1e2025] md:w-64">
              <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">
                Quote & Mindset
              </span>
              <p className="mt-1 text-sm font-bold text-amber-950 italic">
                「細部まで妥協せず、確実に創り上げる。」
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-foreground border border-amber-200">
                  #ものづくり
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-foreground border border-amber-200">
                  #高品質
                </span>
              </div>
            </div>
          </div>

          {/* Shindan Stat Parameter Grid */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="flex items-center justify-between rounded-xl border-2 border-border bg-white px-3 py-2 text-xs font-bold">
              <span className="text-muted-foreground">ロジック設計</span>
              <span className="text-base font-black text-rose-500">◎</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border-2 border-border bg-white px-3 py-2 text-xs font-bold">
              <span className="text-muted-foreground">実装スピード</span>
              <span className="text-base font-black text-rose-500">◎</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border-2 border-border bg-white px-3 py-2 text-xs font-bold">
              <span className="text-muted-foreground">探究心・学習</span>
              <span className="text-base font-black text-rose-500">◎</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border-2 border-border bg-white px-3 py-2 text-xs font-bold">
              <span className="text-muted-foreground">UI/UXへの愛</span>
              <span className="text-base font-black text-rose-500">◎</span>
            </div>
          </div>

          {/* Aru-Aru Callout Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs font-bold text-rose-900">
            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white">
              ♥ このタイプあるある
            </span>
            <span>気になる挙動やデザインの違和感を見つけると、納得がいくまで徹底的に改善しがち。</span>
          </div>
        </div>
      </section>

      {/* Signature Diagnosis Three Solid Cards */}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {/* Coral Orange Card: Karakteristik / 特徴 */}
        <div className="rounded-2xl bg-[#ea580c] p-6 text-white shadow-md transition-transform hover:-translate-y-1">
          <h2 className="text-center text-lg font-black tracking-wide">特徴 (Karakteristik)</h2>
          <div className="shindan-dashed-divider my-3" />
          <p className="text-xs leading-relaxed text-orange-50">
            {profile.identity}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-orange-100">
            {profile.presence}
          </p>
        </div>

        {/* Royal Blue Card: Fokus / 現在のフォーカス */}
        <div className="rounded-2xl bg-[#2563eb] p-6 text-white shadow-md transition-transform hover:-translate-y-1">
          <h2 className="text-center text-lg font-black tracking-wide">現在のフォーカス</h2>
          <div className="shindan-dashed-divider my-3" />
          <p className="text-xs leading-relaxed text-blue-50">
            {profile.currentFocus}
          </p>
          <ul className="mt-3 space-y-1 text-xs text-blue-100">
            <li>• 稼働状況: 積極的・迅速対応</li>
            <li>• モットー: 実用性と品質を両立</li>
          </ul>
        </div>

        {/* Lavender Purple Card: Nilai Inti / 行動方針 */}
        <div className="rounded-2xl bg-[#7c3aed] p-6 text-white shadow-md transition-transform hover:-translate-y-1">
          <h2 className="text-center text-lg font-black tracking-wide">行動指針 & スタイル</h2>
          <div className="shindan-dashed-divider my-3" />
          <ul className="space-y-1.5 text-xs text-purple-100">
            <li>• 自律的思考と丁寧なドキュメンテーション</li>
            <li>• エラーや例外ケースへの頑強な耐性設計</li>
            <li>• 直感的で心地よいユーザー体験の追求</li>
          </ul>
        </div>
      </section>

      {/* Navigation Pills */}
      <nav aria-label="Pintasan Cepat" className="mt-10 flex flex-wrap gap-2 justify-center">
        {[
          ["/profile", "★ Profil Lengkap"],
          ["/projects", "✦ Proyek Unggulan"],
          ["/social", "♡ Tautan Sosial"],
          ["/hobbies", "◎ Minat & Koleksi"],
          ["/games", "🎮 Game Favorit"],
          ["/activity", "⏱ Log Aktivitas"],
        ].map(([to, label]) => (
          <Link
            key={to}
            to={to}
            className="inline-flex min-h-11 items-center rounded-full border-2 border-border bg-white px-5 text-xs font-black text-foreground shadow-xs transition-all hover:border-primary hover:bg-orange-50 active:scale-95"
          >
            {label}
          </Link>
        ))}
        <EcosystemLink
          site="help"
          className="inline-flex min-h-11 items-center rounded-full border-2 border-sky-300 bg-sky-50 px-5 text-xs font-black text-sky-900 shadow-xs transition-all hover:bg-sky-100 active:scale-95"
        >
           Pusat Bantuan
        </EcosystemLink>
      </nav>

      {/* Projects Section - Shindan Project Showcase Cards */}
      <section className="mt-14">
        <div className="flex items-center justify-between border-b-2 border-border pb-3">
          <div>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
              PROJECTS
            </span>
            <h2 className="mt-1 text-2xl font-black text-foreground">Proyek Resmi Atokata</h2>
          </div>
          <Link to="/projects" className="text-xs font-bold text-primary hover:underline">
            Lihat semua proyek ↗
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {projects.map((project) => (
            <EcosystemLink
              key={project.slug}
              site={project.slug}
              className="group relative flex flex-col justify-between rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-black text-foreground group-hover:text-primary transition-colors">
                    {project.name}
                  </h3>
                  <Badge tone="ok">{statusLabel[project.status]}</Badge>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{project.description}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                    #{project.slug}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                    #resmi
                  </span>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-dashed border-border/80 flex items-center justify-between text-xs font-black text-primary">
                <span>Buka rumah proyek</span>
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </EcosystemLink>
          ))}
          <EcosystemLink
            site="help"
            className="group relative flex flex-col justify-between rounded-2xl border-2 border-sky-200 bg-sky-50/40 p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-sky-400 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-black text-sky-900 group-hover:text-sky-700 transition-colors">
                  Help Center
                </h3>
                <Badge tone="blue">SUPPORT</Badge>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-sky-800">
                FAQ interaktif, pemecahan masalah teknis, status layanan, dan saluran kontak langsung.
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-sky-800 border border-sky-200">
                  #bantuan
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-sky-800 border border-sky-200">
                  #status
                </span>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-dashed border-sky-200 flex items-center justify-between text-xs font-black text-sky-800">
              <span>Buka bantuan</span>
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </EcosystemLink>
        </div>
      </section>

      {/* Social Platforms & Hobbies/Game Preferences */}
      <section className="mt-14 grid gap-8 lg:grid-cols-2">
        {/* Left: Social Accounts */}
        <div className="rounded-3xl border-2 border-border/90 bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between border-b-2 border-dashed border-border/80 pb-3">
            <div>
              <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-black text-purple-700">
                SOCIAL
              </span>
              <h2 className="mt-1 text-xl font-black text-foreground">Koneksi & Jejaring</h2>
            </div>
            <Link to="/social" className="text-xs font-bold text-primary hover:underline">
              Semua saluran ↗
            </Link>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2.5">
            {socialPlatforms.map((platform) => (
              <li key={platform.id}>
                <Link
                  to="/social/$platform"
                  params={{ platform: platform.id }}
                  className="block rounded-xl border border-border/80 bg-white p-3 text-xs font-bold shadow-2xs transition-all hover:border-primary/60 hover:bg-orange-50/50"
                >
                  <span className="text-foreground">{platform.name}</span>
                  <span className="mt-1 block text-[11px] font-medium text-muted-foreground truncate">
                    {platform.identity}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Game Preferences */}
        <div className="rounded-3xl border-2 border-border/90 bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between border-b-2 border-dashed border-border/80 pb-3">
            <div>
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-black text-rose-700">
                RANKING
              </span>
              <h2 className="mt-1 text-xl font-black text-foreground">Preferensi Game Pilihan</h2>
            </div>
            <Link to="/games/rankings" className="text-xs font-bold text-primary hover:underline">
              Ranking lengkap ↗
            </Link>
          </div>
          <ol className="mt-4 space-y-2">
            {topGames.map((game, index) => {
              const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉";
              return (
                <li key={game.slug}>
                  <Link
                    to="/games/$slug"
                    params={{ slug: game.slug }}
                    className="flex items-center justify-between rounded-xl border border-border/80 bg-white px-4 py-2.5 text-xs font-bold shadow-2xs transition-all hover:border-primary/60 hover:bg-orange-50/50"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-sm">{medal}</span>
                      <span className="text-foreground">{game.title}</span>
                    </span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-black text-amber-900 border border-amber-200">
                      {game.total} pt
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 text-[11px] font-medium text-muted-foreground">
            {games.length ? `${games.length} judul terdaftar dalam katalog pemeringkatan borda terbobot.` : "Belum ada game terdaftar."}
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
