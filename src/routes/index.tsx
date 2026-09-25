import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { EcosystemLink } from "@/components/layout/ecosystem-link";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { profile } from "@/data/profile";
import { projects, statusLabel } from "@/data/projects";
import { socialPlatforms } from "@/data/social";
import { games } from "@/data/games";
import { subdomains } from "@/data/site";
import { overallRanking } from "@/lib/games/ranking";
import { pageHead, personJsonLd, websiteJsonLd } from "@/lib/seo";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { useI18n } from "@/lib/i18n";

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
  const { t } = useI18n();

  return (
    <SiteShell>
      {/* Hero Welcome Card */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-border/90 bg-card p-6 shadow-sm md:p-8">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {t.home.introBadge}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              {t.common.online}
            </span>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                {t.home.tagline}
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-5xl">
                {t.home.introTitle}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {t.home.introBio}
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-background/60 p-5 shadow-2xs md:w-64">
              <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">
                Motto
              </span>
              <p className="mt-2 text-sm font-semibold text-foreground italic">
                {t.home.quote}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-card px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">
                  #web
                </span>
                <span className="rounded-full bg-card px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">
                  #gaming
                </span>
                <span className="rounded-full bg-card px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">
                  #tools
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Highlight Cards */}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border-2 border-border/80 bg-card p-6 shadow-xs transition-all hover:border-primary/50">
          <h2 className="text-base font-bold text-foreground">{t.home.card1Title}</h2>
          <div className="my-3 h-0.5 w-8 bg-primary rounded-full" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t.home.card1Desc}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-border/80 bg-card p-6 shadow-xs transition-all hover:border-primary/50">
          <h2 className="text-base font-bold text-foreground">{t.home.card2Title}</h2>
          <div className="my-3 h-0.5 w-8 bg-sky-500 rounded-full" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t.home.card2Desc}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-border/80 bg-card p-6 shadow-xs transition-all hover:border-primary/50">
          <h2 className="text-base font-bold text-foreground">{t.home.card3Title}</h2>
          <div className="my-3 h-0.5 w-8 bg-purple-500 rounded-full" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t.home.card3Desc}
          </p>
        </div>
      </section>

      {/* Quick Navigation Shortcuts */}
      <nav aria-label="Quick links" className="mt-8 flex flex-wrap gap-2 justify-center">
        {[
          { to: "/profile", label: t.home.viewProfile },
          { to: "/projects", label: t.home.exploreProjects },
          { to: "/social", label: t.home.socialLinks },
          { to: "/hobbies", label: t.home.hobbiesAndGear },
          { to: "/games", label: t.home.viewGames },
          { to: "/activity", label: t.home.activityLog },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="inline-flex min-h-10 items-center rounded-full border border-border/80 bg-card px-4 text-xs font-semibold text-foreground shadow-2xs transition-all hover:border-primary/50 hover:bg-secondary active:scale-95"
          >
            {item.label}
          </Link>
        ))}
        <EcosystemLink
          site="help"
          className="inline-flex min-h-10 items-center rounded-full border border-sky-300 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/30 px-4 text-xs font-semibold text-sky-900 dark:text-sky-200 shadow-2xs transition-all hover:bg-sky-100 dark:hover:bg-sky-950/50 active:scale-95"
        >
          {t.nav.help}
        </EcosystemLink>
      </nav>

      {/* Projects Section */}
      <section className="mt-14">
        <div className="flex items-center justify-between border-b-2 border-border/70 pb-3">
          <div>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
              {t.nav.projects}
            </span>
            <h2 className="mt-1 text-2xl font-black text-foreground">
              {t.home.recentProjectsTitle}
            </h2>
          </div>
          <Link to="/projects" className="text-xs font-bold text-primary hover:underline">
            {t.home.exploreProjects} ↗
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {projects.map((project) => (
            <EcosystemLink
              key={project.slug}
              site={project.slug}
              className="group relative flex flex-col justify-between rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-black text-foreground group-hover:text-primary transition-colors">
                    {project.name}
                  </h3>
                  <Badge tone="ok">{statusLabel[project.status]}</Badge>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  {project.slug === "walkthruism"
                    ? t.walkthruism.desc
                    : project.slug === "botforge"
                      ? t.botforge.desc
                      : project.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                    #{project.slug}
                  </span>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-border/70 flex items-center justify-between text-xs font-bold text-primary">
                <span>{t.common.open}</span>
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </EcosystemLink>
          ))}
          <EcosystemLink
            site="help"
            className="group relative flex flex-col justify-between rounded-2xl border-2 border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-black text-sky-900 dark:text-sky-200 group-hover:text-sky-700 transition-colors">
                  {subdomains.help.brand}
                </h3>
                <Badge tone="blue">SUPPORT</Badge>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-sky-800 dark:text-sky-300">
                {t.help.desc}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                  #faq
                </span>
                <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                  #status
                </span>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-sky-200 dark:border-sky-900 flex items-center justify-between text-xs font-bold text-sky-800 dark:text-sky-300">
              <span>{t.nav.help}</span>
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </EcosystemLink>
        </div>
      </section>

      {/* Social Platforms & Game Notes */}
      <section className="mt-14 grid gap-8 lg:grid-cols-2">
        {/* Left: Social Accounts */}
        <div className="rounded-3xl border-2 border-border/80 bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <div>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-foreground">
                SOCIAL
              </span>
              <h2 className="mt-1 text-xl font-black text-foreground">{t.home.socialLinks}</h2>
            </div>
            <Link to="/social" className="text-xs font-bold text-primary hover:underline">
              {t.common.viewDetails} ↗
            </Link>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2.5">
            {socialPlatforms.map((platform) => (
              <li key={platform.id}>
                <Link
                  to="/social/$platform"
                  params={{ platform: platform.id }}
                  className="block rounded-xl border border-border/80 bg-background/60 p-3 text-xs font-semibold shadow-2xs transition-all hover:border-primary/50 hover:bg-secondary"
                >
                  <span className="text-foreground">{platform.name}</span>
                  <span className="mt-1 block text-[11px] font-normal text-muted-foreground truncate">
                    {platform.identity}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Game Preferences */}
        <div className="rounded-3xl border-2 border-border/80 bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <div>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-foreground">
                GAMES
              </span>
              <h2 className="mt-1 text-xl font-black text-foreground">{t.home.topGamesTitle}</h2>
            </div>
            <Link to="/games/rankings" className="text-xs font-bold text-primary hover:underline">
              {t.common.viewDetails} ↗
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
                    className="flex items-center justify-between rounded-xl border border-border/80 bg-background/60 px-4 py-2.5 text-xs font-semibold shadow-2xs transition-all hover:border-primary/50 hover:bg-secondary"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-sm">{medal}</span>
                      <span className="text-foreground">{game.title}</span>
                    </span>
                    <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] font-bold text-foreground">
                      {game.total} pt
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 text-[11px] text-muted-foreground">
            {games.length ? `${games.length} titles listed.` : "No games listed yet."}
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
