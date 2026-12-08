import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { hobbies, localizeHobby } from "@/data/hobbies";
import { profile } from "@/data/profile";
import { localizeProject, projects } from "@/data/projects";
import { localizeSocialPlatform, socialPlatforms } from "@/data/social";
import { pageHead, profileJsonLd } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/profile")({
  head: () => ({
    ...pageHead({
      title: "Profile",
      description: `${profile.identity} ${profile.statement}`.slice(0, 155),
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
  const { lang, t } = useI18n();
  const localizedProjects = projects.map((p) => localizeProject(p, lang));

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.profile }]} />
      <PageHeader
        eyebrow={`${t.profile.handle} · ${t.home.introBadge}`}
        title="Atokata"
        description={t.profile.bio}
      />

      {/* Profile Overview Metrics */}
      <dl className="grid grid-cols-2 gap-4 border-b border-border pb-10 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">
            {t.profile.projectsMetricLabel}
          </dt>
          <dd className="mt-1.5 font-mono text-base font-bold text-foreground tabular-nums">
            {localizedProjects.length} {t.profile.activeSuffix}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">
            {t.profile.focusMetricLabel}
          </dt>
          <dd className="mt-1.5 font-mono text-base font-bold text-foreground">
            {t.profile.focusMetricValue}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">
            {t.profile.presenceMetricLabel}
          </dt>
          <dd className="mt-1.5 font-mono text-base font-bold text-foreground">
            {t.profile.presenceTitle}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">
            {t.profile.domainMetricLabel}
          </dt>
          <dd className="mt-1.5 font-mono text-base font-bold text-primary">
            atokata.my.id
          </dd>
        </div>
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
        <article className="space-y-10">
          {/* Working Philosophy */}
          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-base font-bold text-foreground">{t.profile.statementTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t.profile.statementText}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t.profile.presenceDesc}
            </p>
          </section>

          {/* Core Projects */}
          <section>
            <div className="flex items-baseline justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">{t.profile.workingOnTitle}</h2>
              <Link to="/projects" className="font-mono text-xs text-primary hover:underline">
                {t.profile.breakdownLink} ↗
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
              <li className="p-5">
                <Link
                  to="/walkthruism"
                  className="flex items-center justify-between text-sm font-bold text-foreground hover:text-primary transition-colors"
                >
                  <span>Walkthruism</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-primary">
                    {t.common.viewDetails}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {t.walkthruism.desc}
                </p>
              </li>
              <li className="p-5">
                <Link
                  to="/botforge"
                  className="flex items-center justify-between text-sm font-bold text-foreground hover:text-primary transition-colors"
                >
                  <span>Botforge</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-primary">
                    {t.common.viewDetails}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {t.botforge.desc}
                </p>
              </li>
            </ul>
          </section>
        </article>

        <aside className="space-y-8">
          {/* Projects Summary */}
          <section className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-baseline justify-between border-b border-border/80 pb-3">
              <h2 className="text-sm font-bold text-foreground">{t.nav.projects}</h2>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {localizedProjects.length}
              </span>
            </div>
            <ul className="mt-3 divide-y divide-border/60 text-xs">
              {localizedProjects.map((project) => (
                <li key={project.slug} className="flex items-center justify-between gap-3 py-2.5">
                  <Link
                    to="/projects/$slug"
                    params={{ slug: project.slug }}
                    className="font-medium text-foreground hover:text-primary transition-colors"
                  >
                    {project.name}
                  </Link>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                    {project.statusText}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Hobbies */}
          <section className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-baseline justify-between border-b border-border/80 pb-3">
              <h2 className="text-sm font-bold text-foreground">{t.profile.hobbiesTitle}</h2>
              <Link to="/hobbies" className="font-mono text-[11px] text-primary hover:underline">
                {t.profile.allHobbiesLink} ↗
              </Link>
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              {hobbies.map((rawHobby) => {
                const hobby = localizeHobby(rawHobby, lang);
                return (
                  <li key={hobby.slug}>
                    <Link
                      to="/hobbies"
                      hash={hobby.slug}
                      className="flex items-baseline justify-between text-foreground/90 hover:text-primary transition-colors"
                    >
                      <span className="font-medium">{hobby.displayTitle}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">→</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Social Links */}
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="border-b border-border/80 pb-3 text-sm font-bold text-foreground">
              {t.home.socialLinks}
            </h2>
            <ul className="mt-3 divide-y divide-border/60 text-xs">
              {socialPlatforms.map((rawPlatform) => {
                const platform = localizeSocialPlatform(rawPlatform, lang);
                return (
                  <li key={platform.id}>
                    <Link
                      to="/social/$platform"
                      params={{ platform: platform.id }}
                      className="flex items-center justify-between py-2 hover:text-primary transition-colors"
                    >
                      <span className="font-medium text-foreground">{platform.name}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {platform.displayIdentity}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
    </SiteShell>
  );
}
