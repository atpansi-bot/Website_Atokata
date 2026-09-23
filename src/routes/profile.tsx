import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { hobbies } from "@/data/hobbies";
import { profile } from "@/data/profile";
import { projects, statusLabel } from "@/data/projects";
import { socialPlatforms } from "@/data/social";
import { pageHead, profileJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/profile")({
  head: () => ({
    ...pageHead({
      title: "Profil Atokata – Karakter, Filosofi Kerja & Rekayasa Sistem",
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
  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Profil" }]} />
      
      {/* Profile Shindan Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border-3 border-[#1e2025] bg-white p-6 shadow-[4px_5px_0px_#1e2025] md:p-8">
        <div className="pointer-events-none absolute inset-0 bg-shindan-gingham opacity-50" />
        
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-border/80 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-black text-orange-800 border border-orange-300">
              <span>★</span> OFFICIAL PROFILE CARD
            </span>
            <span className="text-xs font-extrabold text-muted-foreground">
              ATOKATA IDENTITY SHEET
            </span>
          </div>

          <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-black text-primary uppercase tracking-widest">
                Karakter & Profil
              </p>
              <h1 className="mt-1 text-3xl font-black text-foreground sm:text-5xl">
                Atokata
              </h1>
              <p className="mt-2 text-sm font-bold text-orange-600">
                {profile.identity}
              </p>
            </div>

            <div className="rounded-2xl border-2 border-border bg-white p-4 text-xs shadow-xs md:max-w-xs">
              <span className="font-black text-foreground uppercase tracking-wider text-[10px]">
                Status Kehadiran
              </span>
              <p className="mt-1 text-muted-foreground leading-relaxed">
                {profile.presence}
              </p>
            </div>
          </div>

          {/* Stat Meters */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-3 text-center">
              <span className="text-[11px] font-bold text-muted-foreground">Konsistensi</span>
              <p className="mt-1 text-sm font-black text-primary">★★★★★</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 text-center">
              <span className="text-[11px] font-bold text-muted-foreground">Kecepatan Rilis</span>
              <p className="mt-1 text-sm font-black text-primary">★★★★☆</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 text-center">
              <span className="text-[11px] font-bold text-muted-foreground">Ketelitian Kode</span>
              <p className="mt-1 text-sm font-black text-primary">★★★★★</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3 text-center">
              <span className="text-[11px] font-bold text-muted-foreground">Eksplorasi Ide</span>
              <p className="mt-1 text-sm font-black text-primary">★★★★★</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <article className="space-y-6">
          {/* Statement Card */}
          <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-black text-foreground uppercase tracking-wider flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-primary" />
              Pernyataan & Filosofi Kerja
            </h2>
            <div className="shindan-dashed-divider-dark my-3" />
            <p className="text-sm leading-relaxed text-muted-foreground">{profile.statement}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{profile.currentFocus}</p>
          </div>

          {/* Fokus Kerja Proyek */}
          <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-black text-foreground uppercase tracking-wider flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-blue-500" />
              Pilar Fokus Pengembangan
            </h2>
            <div className="shindan-dashed-divider-dark my-3" />
            <ul className="grid gap-3.5">
              {profile.focus.map((item) => (
                <li key={item.title} className="rounded-xl border border-border/80 bg-white p-4 shadow-2xs transition-all hover:border-primary/50">
                  <Link
                    to={item.href as "/walkthruism" | "/botforge"}
                    className="font-bold text-foreground hover:text-primary flex items-center justify-between"
                  >
                    <span>{item.title}</span>
                    <span className="text-xs text-primary font-bold">Detail ↗</span>
                  </Link>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <aside className="space-y-6">
          {/* Proyek Ringkas */}
          <section className="rounded-2xl border-2 border-border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center justify-between">
              <span>★ Proyek</span>
              <span className="text-xs font-normal text-muted-foreground">{projects.length} entri</span>
            </h2>
            <div className="shindan-dashed-divider-dark my-3" />
            <ul className="space-y-2 text-xs font-bold">
              {projects.map((project) => (
                <li key={project.slug} className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-white p-2.5">
                  <Link to={`/projects/${project.slug}`} className="hover:text-primary transition-colors">
                    {project.name}
                  </Link>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700 font-bold border border-emerald-200">
                    {statusLabel[project.status]}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Minat */}
          <section className="rounded-2xl border-2 border-border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-black text-foreground uppercase tracking-wider">
              ◎ Minat Pilihan
            </h2>
            <div className="shindan-dashed-divider-dark my-3" />
            <div className="flex flex-wrap gap-1.5">
              {hobbies.map((hobby) => (
                <Link
                  key={hobby.slug}
                  to="/hobbies"
                  hash={hobby.slug}
                  className="rounded-full border border-border/80 bg-white px-3 py-1 text-xs font-bold text-foreground shadow-2xs hover:bg-orange-50 hover:border-primary/50 transition-all"
                >
                  {hobby.title}
                </Link>
              ))}
            </div>
          </section>

          {/* Kehadiran Sosial */}
          <section className="rounded-2xl border-2 border-border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-black text-foreground uppercase tracking-wider">
              ♡ Jejaring Terverifikasi
            </h2>
            <div className="shindan-dashed-divider-dark my-3" />
            <ul className="space-y-1.5 text-xs font-bold">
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
