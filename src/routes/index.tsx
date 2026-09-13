import { Link, createFileRoute } from "@tanstack/react-router";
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
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { wtStats } from "@/lib/walkthruism/functions";
import { highlightGames, recentActivity } from "@/data/walkthruism/activity-log";

export const Route = createFileRoute("/")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site === "walkthruism") {
      const s = await wtStats();
      return {
        site,
        stats: s,
        highlights: highlightGames(6),
        activity: recentActivity(3),
      } as const;
    }
    if (site === "help") {
      return { site } as const;
    }
    if (site === "botforge") {
      return { site } as const;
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
  const data = Route.useLoaderData();
  if (data.site === "walkthruism") {
    return <WalkthruismHomeOnRoot data={data} />;
  }
  if (data.site === "help") {
    return (
      <SiteShell variant="help">
        <h1 className="font-serif text-4xl">Help Center</h1>
        <p className="mt-2 text-muted-foreground">Bantuan dan dokumentasi ekosistem Atokata.</p>
        <Link to="/help" className="mt-4 inline-block text-sm underline">
          Buka Help
        </Link>
      </SiteShell>
    );
  }
  if (data.site === "botforge") {
    return (
      <SiteShell variant="botforge">
        <h1 className="font-serif text-4xl">Botforge</h1>
        <p className="mt-2 text-muted-foreground">Proyek Botforge dalam ekosistem Atokata.</p>
        <Link to="/botforge" className="mt-4 inline-block text-sm underline">
          Buka Botforge
        </Link>
      </SiteShell>
    );
  }
  const topGames = overallRanking().slice(0, 3);

  return (
    <SiteShell>
      <section className="grid gap-8 border-b border-border pb-14 md:grid-cols-[1.4fr_0.8fr] md:items-end">
        <div className="stagger-in">
          <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">Atokata</p>
          <h1 className="mt-4 font-serif text-5xl text-foreground md:text-7xl">Atokata</h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{profile.statement}</p>
        </div>
        <p className="text-sm text-muted-foreground md:text-right">{profile.currentFocus}</p>
      </section>

      <nav aria-label="Pintasan" className="mt-8 flex flex-wrap gap-2">
        {[
          ["/profile", "Profil"],
          ["/projects", "Proyek"],
          ["/social", "Sosial"],
          ["/hobbies", "Minat"],
          ["/games", "Game"],
          ["/activity", "Aktivitas"],
        ].map(([to, label]) => (
          <Link
            key={to}
            to={to}
            className="inline-flex min-h-11 items-center rounded-full bg-secondary px-4 text-sm text-foreground"
          >
            {label}
          </Link>
        ))}
        <EcosystemLink
          site="help"
          className="inline-flex min-h-11 items-center rounded-full bg-secondary px-4 text-sm text-foreground"
        >
          Bantuan
        </EcosystemLink>
      </nav>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {projects.map((project) => (
          <EcosystemLink
            key={project.slug}
            site={project.slug}
            className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-2xl">{project.name}</h2>
              <Badge tone="ok">{statusLabel[project.status]}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{project.description}</p>
            <p className="mt-4 inline-flex items-center gap-1 text-sm">
              Buka rumah proyek <ArrowUpRight className="size-4" />
            </p>
          </EcosystemLink>
        ))}
        <EcosystemLink
          site="help"
          className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)] transition-transform duration-150 hover:-translate-y-0.5"
        >
          <h2 className="font-serif text-2xl">Help Center</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            FAQ, pemecahan masalah, status sistem, dan formulir kontak.
          </p>
          <p className="mt-4 inline-flex items-center gap-1 text-sm">
            Buka bantuan <ArrowUpRight className="size-4" />
          </p>
        </EcosystemLink>
      </section>

      <section className="mt-16 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-3xl">Ikhtisar</h2>
          <p className="mt-4 text-muted-foreground">{profile.identity}</p>
          <p className="mt-3 text-muted-foreground">{profile.presence}</p>
          <Link to="/profile" className="mt-4 inline-block text-sm hover:underline">
            Baca profil
          </Link>
        </div>
        <div>
          <h2 className="font-serif text-3xl">Sosial</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {socialPlatforms.map((platform) => (
              <li key={platform.id}>
                <Link
                  to="/social/$platform"
                  params={{ platform: platform.id }}
                  className="block rounded-xl bg-secondary px-3 py-3 text-sm"
                >
                  {platform.name}
                  <span className="mt-1 block text-xs text-muted-foreground">{platform.identity}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_0.8fr]">
        <div>
          <h2 className="font-serif text-3xl">Minat</h2>
          <ul className="mt-4 grid gap-3">
            {hobbies.map((hobby) => (
              <li key={hobby.slug} className="border-b border-border pb-3">
                <p className="text-xs text-muted-foreground">{hobby.group}</p>
                <Link to="/hobbies" hash={hobby.slug} className="text-lg hover:underline">
                  {hobby.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-3xl">Preferensi game</h2>
          <ol className="mt-4 grid gap-2">
            {topGames.map((game, index) => (
              <li key={game.slug}>
                <Link
                  to="/games/$slug"
                  params={{ slug: game.slug }}
                  className="flex items-baseline justify-between gap-3 rounded-xl bg-card px-4 py-3 shadow-[var(--shadow-border)]"
                >
                  <span>
                    <span className="mr-3 font-mono text-sm text-muted-foreground tabular-nums">
                      {index + 1}
                    </span>
                    {game.title}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {game.total}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted-foreground">
            {games.length ? `${games.length} judul dalam peringkat preferensi.` : "Peringkat preferensi belum diisi."}
          </p>
          <Link to="/games/rankings" className="mt-2 inline-block text-sm hover:underline">
            Lihat ranking lengkap
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}


function WalkthruismHomeOnRoot({
  data,
}: {
  data: {
    stats: { games: number; guides: number; genres: number; platforms: number; generatedAt?: string };
    highlights: { slug: string; title: string; developer: string; metacritic?: number | null; release_year: number }[];
    activity: { id: string; title: string; summary: string; href?: string }[];
  };
}) {
  const { stats, highlights, activity } = data;
  return (
    <WalkthruismChrome>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Walkthruism</p>
      <h1 className="mt-2 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">
        Global Video Game Database, Guide, Archive & Interactive Analysis
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Katalog video game lintas genre. Modul data hanya muncul jika relevan untuk judul tersebut.
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/walkthruism/games" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
          Cari & filter game
        </Link>
        <Link to="/walkthruism/guides" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Panduan
        </Link>
      </div>
      <section className="mt-14">
        <h2 className="font-serif text-3xl">Statistik katalog</h2>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Game", value: stats.games },
            { label: "Genre", value: stats.genres },
            { label: "Platform", value: stats.platforms },
            { label: "Entri terkait", value: stats.guides },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-card p-4">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 font-serif text-3xl tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="mt-14">
        <h2 className="font-serif text-3xl">Sorotan</h2>
        {highlights.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Belum ada judul di katalog.</p>
        ) : (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {highlights.map((g) => (
              <li key={g.slug} className="rounded-2xl bg-card p-4">
                <Link to="/walkthruism/games/$slug" params={{ slug: g.slug }} className="font-medium hover:underline">
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-14">
        <h2 className="font-serif text-3xl">Aktivitas</h2>
        <ul className="mt-4 space-y-3">
          {activity.map((e) => (
            <li key={e.id} className="text-sm">
              <span className="font-medium">{e.title}</span>
              <p className="text-muted-foreground">{e.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </WalkthruismChrome>
  );
}
