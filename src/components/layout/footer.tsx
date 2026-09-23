import { Link } from "@tanstack/react-router";
import { projects } from "@/data/projects";
import { helpNav, siteConfig, subdomains, type SiteVariant } from "@/data/site";
import { socialPlatforms } from "@/data/social";

export function Footer({ variant = "main" }: { variant?: SiteVariant }) {
  const year = new Date().getFullYear();

  if (variant === "help") {
    return (
      <footer className="mt-20 border-t-2 border-border/80 bg-white/70 pb-24 backdrop-blur-xs lg:pb-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3 md:px-6">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 shadow-xs">
            <p className="text-xl font-black text-sky-900">{subdomains.help.brand}</p>
            <p className="mt-2 text-xs leading-relaxed text-sky-700">{subdomains.help.tagline}</p>
            <p className="mt-4 text-xs font-semibold text-muted-foreground">
              Bagian dari ekosistem{" "}
              <a href={siteConfig.canonicalUrl} className="text-sky-700 underline underline-offset-2 hover:text-sky-900">
                Atokata
              </a>
              .
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">★ Navigasi Bantuan</p>
            <ul className="mt-3 space-y-2 text-xs font-semibold">
              {helpNav.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-foreground hover:text-primary transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">✦ Ekosistem Terkait</p>
            <ul className="mt-3 space-y-2 text-xs font-semibold">
              <li>
                <a href={siteConfig.canonicalUrl} className="text-foreground hover:text-primary transition-colors">
                  atokata.my.id (Hub Utama)
                </a>
              </li>
              <li>
                <a href={subdomains.walkthruism.url} className="text-foreground hover:text-primary transition-colors">
                  Walkthruism
                </a>
              </li>
              <li>
                <a href={subdomains.botforge.url} className="text-foreground hover:text-primary transition-colors">
                  Botforge
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-4 text-center text-xs font-medium text-muted-foreground md:px-6">
          © {year} Atokata · Help Center
        </p>
      </footer>
    );
  }

  if (variant === "walkthruism" || variant === "botforge") {
    const site = subdomains[variant];
    return (
      <footer className="mt-20 border-t-2 border-border/80 bg-white/70 pb-24 backdrop-blur-xs lg:pb-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2 md:px-6">
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
            <p className="text-xl font-black text-foreground">{site.brand}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{site.tagline}</p>
            <p className="mt-4 text-xs font-semibold text-muted-foreground">
              Proyek publik dalam ekosistem{" "}
              <a href={siteConfig.canonicalUrl} className="text-primary underline underline-offset-2 hover:opacity-80">
                Atokata
              </a>
              .
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">✦ Ekosistem Terhubung</p>
            <ul className="mt-3 space-y-2 text-xs font-semibold">
              <li>
                <a href={siteConfig.canonicalUrl} className="text-foreground hover:text-primary transition-colors">
                  Hub utama — atokata.my.id
                </a>
              </li>
              <li>
                <a href={subdomains.help.url} className="text-foreground hover:text-primary transition-colors">
                  Help Center
                </a>
              </li>
              {variant === "walkthruism" ? (
                <li>
                  <a href={subdomains.botforge.url} className="text-foreground hover:text-primary transition-colors">
                    Botforge
                  </a>
                </li>
              ) : (
                <li>
                  <a href={subdomains.walkthruism.url} className="text-foreground hover:text-primary transition-colors">
                    Walkthruism
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-4 text-center text-xs font-medium text-muted-foreground md:px-6">
          © {year} Atokata · {site.brand}
        </p>
      </footer>
    );
  }

  return (
    <footer className="mt-20 border-t-2 border-border/80 bg-white/70 pb-24 backdrop-blur-xs lg:pb-12">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-black text-white">
              A
            </span>
            <p className="text-xl font-black text-foreground">{siteConfig.name}</p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{siteConfig.tagline}</p>
          <div className="mt-4 flex flex-wrap gap-1">
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">#ポートフォリオ</span>
            <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-600">#開発</span>
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">★ Proyek</p>
          <ul className="mt-3 space-y-2 text-xs font-semibold">
            {projects.map((project) => (
              <li key={project.slug}>
                <a href={project.subdomain} className="text-foreground hover:text-primary transition-colors">
                  {project.name}
                </a>
              </li>
            ))}
            <li>
              <a href={subdomains.help.url} className="text-foreground hover:text-primary transition-colors">
                Help Center
              </a>
            </li>
          </ul>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">♡ Sosial</p>
          <ul className="mt-3 space-y-2 text-xs font-semibold">
            {socialPlatforms.slice(0, 6).map((platform) => (
              <li key={platform.id}>
                <Link
                  to="/social/$platform"
                  params={{ platform: platform.id }}
                  className="text-foreground hover:text-primary transition-colors"
                >
                  {platform.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">◎ Situs & Kebijakan</p>
          <ul className="mt-3 space-y-2 text-xs font-semibold">
            <li>
              <Link to="/privacy" className="text-foreground hover:text-primary transition-colors">
                Privasi
              </Link>
            </li>
            <li>
              <Link to="/terms" className="text-foreground hover:text-primary transition-colors">
                Ketentuan
              </Link>
            </li>
            <li>
              <a href={`${subdomains.help.url}/status`} className="text-foreground hover:text-primary transition-colors">
                Status Sistem
              </a>
            </li>
            <li>
              <a href={`${subdomains.help.url}/contact`} className="text-foreground hover:text-primary transition-colors">
                Kontak & Saran
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-4 text-center text-xs font-medium text-muted-foreground md:px-6">
        © {year} Atokata. Semua hak cipta dan data tersinkronisasi secara kanonik.
      </p>
    </footer>
  );
}
