import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { hobbies } from "@/data/hobbies";
import { profile } from "@/data/profile";
import { projects, statusLabel } from "@/data/projects";
import { socialPlatforms } from "@/data/social";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/profile")({
  head: () =>
    pageHead({
      title: "Profil",
      description: profile.identity,
      path: "/profile",
    }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Profil" }]} />
      <PageHeader eyebrow="Profil" title="Atokata" description={profile.identity} />
      <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="max-w-2xl space-y-5 text-base leading-relaxed text-muted-foreground">
          <p>{profile.statement}</p>
          <p>{profile.presence}</p>
          <p>{profile.currentFocus}</p>
          <h2 className="pt-4 font-serif text-2xl text-foreground">Fokus</h2>
          <ul className="grid gap-4">
            {profile.focus.map((item) => (
              <li key={item.title} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]">
                <Link to={item.href as "/walkthruism" | "/botforge"} className="text-foreground">
                  {item.title}
                </Link>
                <p className="mt-2 text-sm">{item.text}</p>
              </li>
            ))}
          </ul>
        </article>
        <aside className="grid gap-8">
          <section>
            <h2 className="font-serif text-2xl">Proyek</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {projects.map((project) => (
                <li key={project.slug} className="flex items-center justify-between gap-3">
                  <Link to={`/projects/${project.slug}`}>{project.name}</Link>
                  <span className="text-muted-foreground">{statusLabel[project.status]}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-2xl">Minat</h2>
            <ul className="mt-3 space-y-1 text-sm">
              {hobbies.map((hobby) => (
                <li key={hobby.slug}>
                  <Link to="/hobbies" hash={hobby.slug}>
                    {hobby.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-2xl">Kehadiran</h2>
            <ul className="mt-3 space-y-1 text-sm">
              {socialPlatforms.map((platform) => (
                <li key={platform.id}>
                  <Link to="/social/$platform" params={{ platform: platform.id }}>
                    {platform.name}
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
