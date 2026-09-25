import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { hobbies } from "@/data/hobbies";
import { profile } from "@/data/profile";
import { projects, statusLabel } from "@/data/projects";
import { socialPlatforms } from "@/data/social";
import { pageHead, profileJsonLd } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/profile")({
  head: () => ({
    ...pageHead({
      title: "Atokata – Profile",
      description: `${profile.identity}. ${profile.statement}`.slice(0, 155),
      path: "/profile",
      type: "profile",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(profileJsonLd),
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t } = useI18n();

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.profile }]} />

      {/* Profile Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-border/90 bg-card p-6 shadow-sm md:p-8">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {t.nav.profile}
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              {t.profile.handle}
            </span>
          </div>

          <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-black text-foreground sm:text-5xl">
                Atokata
              </h1>
              <p className="mt-2 text-sm font-semibold text-primary">
                {t.home.introBadge}
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {t.profile.bio}
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-background/60 p-4 text-xs shadow-2xs md:max-w-xs">
              <span className="font-bold text-foreground uppercase tracking-wider text-[10px]">
                {t.profile.presenceTitle}
              </span>
              <p className="mt-1 text-muted-foreground leading-relaxed">
                {t.profile.presenceDesc}
              </p>
            </div>
          </div>

          {/* Clean Metrics Grid */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-border/80 bg-background/60 p-3 text-center">
              <span className="text-[11px] font-semibold text-muted-foreground">Projects</span>
              <p className="mt-1 font-mono text-base font-bold text-primary">2 Active</p>
            </div>
            <div className="rounded-xl border border-border/80 bg-background/60 p-3 text-center">
              <span className="text-[11px] font-semibold text-muted-foreground">Focus</span>
              <p className="mt-1 font-mono text-base font-bold text-primary">Web &amp; Bots</p>
            </div>
            <div className="rounded-xl border border-border/80 bg-background/60 p-3 text-center">
              <span className="text-[11px] font-semibold text-muted-foreground">Status</span>
              <p className="mt-1 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">Available</p>
            </div>
            <div className="rounded-xl border border-border/80 bg-background/60 p-3 text-center">
              <span className="text-[11px] font-semibold text-muted-foreground">Location</span>
              <p className="mt-1 font-mono text-base font-bold text-foreground">Internet</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <article className="space-y-6">
          {/* Statement Card */}
          <div className="rounded-2xl border-2 border-border/80 bg-card p-6 shadow-xs">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <span className="size-2 rounded-full bg-primary" />
              {t.profile.statementTitle}
            </h2>
            <div className="my-3 h-px bg-border/80" />
            <p className="text-sm leading-relaxed text-muted-foreground">{t.profile.statementText}</p>
          </div>

          {/* Core Projects */}
          <div className="rounded-2xl border-2 border-border/80 bg-card p-6 shadow-xs">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <span className="size-2 rounded-full bg-sky-500" />
              {t.profile.workingOnTitle}
            </h2>
            <div className="my-3 h-px bg-border/80" />
            <ul className="grid gap-3.5">
              <li className="rounded-xl border border-border/80 bg-background/60 p-4 shadow-2xs transition-all hover:border-primary/50">
                <Link
                  to="/walkthruism"
                  className="font-bold text-foreground hover:text-primary flex items-center justify-between"
                >
                  <span>Walkthruism</span>
                  <span className="text-xs text-primary font-bold">{t.common.viewDetails} ↗</span>
                </Link>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {t.walkthruism.desc}
                </p>
              </li>
              <li className="rounded-xl border border-border/80 bg-background/60 p-4 shadow-2xs transition-all hover:border-primary/50">
                <Link
                  to="/botforge"
                  className="font-bold text-foreground hover:text-primary flex items-center justify-between"
                >
                  <span>Botforge</span>
                  <span className="text-xs text-primary font-bold">{t.common.viewDetails} ↗</span>
                </Link>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {t.botforge.desc}
                </p>
              </li>
            </ul>
          </div>
        </article>

        <aside className="space-y-6">
          {/* Projects Summary */}
          <section className="rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs">
            <h2 className="text-sm font-bold text-foreground flex items-center justify-between">
              <span>{t.nav.projects}</span>
              <span className="text-xs font-normal text-muted-foreground">{projects.length}</span>
            </h2>
            <div className="my-3 h-px bg-border/80" />
            <ul className="space-y-2 text-xs font-semibold">
              {projects.map((project) => (
                <li
                  key={project.slug}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/60 p-2.5"
                >
                  <Link
                    to="/projects/$slug"
                    params={{ slug: project.slug }}
                    className="hover:text-primary transition-colors"
                  >
                    {project.name}
                  </Link>
                  <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800">
                    {statusLabel[project.status]}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Hobbies */}
          <section className="rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs">
            <h2 className="text-sm font-bold text-foreground">
              {t.profile.hobbiesTitle}
            </h2>
            <div className="my-3 h-px bg-border/80" />
            <div className="flex flex-wrap gap-1.5">
              {hobbies.map((hobby) => (
                <Link
                  key={hobby.slug}
                  to="/hobbies"
                  hash={hobby.slug}
                  className="rounded-full border border-border/80 bg-background/60 px-3 py-1 text-xs font-medium text-foreground shadow-2xs hover:border-primary/50 hover:bg-secondary transition-all"
                >
                  {hobby.title}
                </Link>
              ))}
            </div>
          </section>

          {/* Social Links */}
          <section className="rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs">
            <h2 className="text-sm font-bold text-foreground">
              {t.home.socialLinks}
            </h2>
            <div className="my-3 h-px bg-border/80" />
            <ul className="space-y-1.5 text-xs font-semibold">
              {socialPlatforms.map((platform) => (
                <li key={platform.id}>
                  <Link
                    to="/social/$platform"
                    params={{ platform: platform.id }}
                    className="flex items-center justify-between rounded-lg p-2 hover:bg-secondary transition-colors"
                  >
                    <span>{platform.name}</span>
                    <span className="text-[11px] font-normal text-muted-foreground">{platform.identity}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </SiteShell>
  );
}
