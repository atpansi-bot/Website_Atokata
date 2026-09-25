import { Link } from "@tanstack/react-router";
import { projects } from "@/data/projects";
import { helpNav, siteConfig, subdomains, type SiteVariant } from "@/data/site";
import { socialPlatforms } from "@/data/social";
import { useI18n } from "@/lib/i18n";

export function Footer({ variant = "main" }: { variant?: SiteVariant }) {
  const year = new Date().getFullYear();
  const { t } = useI18n();

  if (variant === "help") {
    return (
      <footer className="mt-20 border-t-2 border-border/80 bg-card/60 pb-24 backdrop-blur-xs lg:pb-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3 md:px-6">
          <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/50 dark:bg-sky-950/20 p-5 shadow-xs">
            <p className="text-xl font-black text-sky-900 dark:text-sky-200">{subdomains.help.brand}</p>
            <p className="mt-2 text-xs leading-relaxed text-sky-700 dark:text-sky-300">
              {t.footer.helpTagline}
            </p>
            <p className="mt-4 text-xs font-semibold text-muted-foreground">
              Part of{" "}
              <a href={siteConfig.canonicalUrl} className="text-primary underline underline-offset-2 hover:opacity-80">
                Atokata
              </a>
              .
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              {t.footer.helpNavTitle}
            </p>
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
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              {t.footer.ecosystemTitle}
            </p>
            <ul className="mt-3 space-y-2 text-xs font-semibold">
              <li>
                <a href={siteConfig.canonicalUrl} className="text-foreground hover:text-primary transition-colors">
                  atokata.my.id ({t.nav.mainHub})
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
          © {year} Atokata · {subdomains.help.brand}
        </p>
      </footer>
    );
  }

  if (variant === "walkthruism" || variant === "botforge") {
    const site = subdomains[variant];
    const tagline = variant === "walkthruism" ? t.footer.walkthruismTagline : t.footer.botforgeTagline;

    return (
      <footer className="mt-20 border-t-2 border-border/80 bg-card/60 pb-24 backdrop-blur-xs lg:pb-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2 md:px-6">
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
            <p className="text-xl font-black text-foreground">{site.brand}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{tagline}</p>
            <p className="mt-4 text-xs font-semibold text-muted-foreground">
              Built and maintained under{" "}
              <a href={siteConfig.canonicalUrl} className="text-primary underline underline-offset-2 hover:opacity-80">
                Atokata
              </a>
              .
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              {t.footer.ecosystemTitle}
            </p>
            <ul className="mt-3 space-y-2 text-xs font-semibold">
              <li>
                <a href={siteConfig.canonicalUrl} className="text-foreground hover:text-primary transition-colors">
                  {t.nav.mainHub} — atokata.my.id
                </a>
              </li>
              <li>
                <a href={subdomains.help.url} className="text-foreground hover:text-primary transition-colors">
                  {t.nav.help}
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
    <footer className="mt-20 border-t-2 border-border/80 bg-card/60 pb-24 backdrop-blur-xs lg:pb-12">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-black text-white">
              A
            </span>
            <p className="text-xl font-black text-foreground">{siteConfig.name}</p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {t.footer.mainTagline}
          </p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            {t.footer.projectsTitle}
          </p>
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
                {t.nav.help}
              </a>
            </li>
          </ul>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            {t.nav.social}
          </p>
          <ul className="mt-3 space-y-2 text-xs font-semibold">
            {socialPlatforms.slice(0, 4).map((item) => (
              <li key={item.id}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  {item.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            {t.common.theme} &amp; {t.common.language}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {t.home.quote}
          </p>
          <p className="mt-4 text-[11px] text-muted-foreground font-mono">
            {siteConfig.canonicalHost}
          </p>
        </div>
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-4 text-center text-xs font-medium text-muted-foreground md:px-6">
        © {year} Atokata · All rights reserved.
      </p>
    </footer>
  );
}
