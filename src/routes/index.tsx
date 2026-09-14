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
