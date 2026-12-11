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
      <footer className="site-footer site-footer--help">
        <div className="site-footer__grid">
          <div className="site-footer__identity">
            <span className="site-footer__eyebrow">ATOKATA / SUPPORT</span>
            <p className="site-footer__brand">Help Center</p>
            <p>{t.footer.helpTagline}</p>
            <a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2">{siteConfig.canonicalHost}<span aria-hidden="true"> ↗</span></a>
          </div>
          <div className="site-footer__column">
            <h2>{t.footer.helpNavTitle}</h2>
            <ul>
              {helpNav.map((item) => (
                <li key={item.to}><Link to={item.to} className="text-foreground/90 underline underline-offset-2">{item.label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="site-footer__column">
            <h2>{t.footer.ecosystemTitle}</h2>
            <ul>
              <li><a href={subdomains.walkthruism.url} className="text-foreground/90 underline underline-offset-2">Walkthruism ↗</a></li>
              <li><a href={subdomains.botforge.url} className="text-foreground/90 underline underline-offset-2">Botforge ↗</a></li>
              <li><a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2">Atokata ↗</a></li>
            </ul>
          </div>
        </div>
        <div className="site-footer__base">
          <span>© {year} Atokata</span>
          <div>
            <a href={siteConfig.canonicalUrl + "/privacy"}>{t.nav.privacy}</a>
            <a href={siteConfig.canonicalUrl + "/terms"}>{t.nav.terms}</a>
          </div>
        </div>
      </footer>
    );
  }

  if (variant === "walkthruism" || variant === "botforge") {
    const site = subdomains[variant];
    const tagline = variant === "walkthruism" ? t.footer.walkthruismTagline : t.footer.botforgeTagline;
    return (
      <footer className="mt-24 border-t border-border bg-background pb-20 lg:pb-12">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2 md:px-8">
          <div>
            <p className="text-base font-bold tracking-tight text-foreground">{site.brand}</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">{tagline}</p>
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              Atokata Ecosystem · <a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2">{siteConfig.canonicalHost}</a>
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-medium text-muted-foreground">{t.footer.ecosystemTitle}</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li><a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2">{t.nav.mainHub} · atokata.my.id</a></li>
              <li><a href={subdomains.help.url} className="underline underline-offset-2">{t.nav.help}</a></li>
              {variant === "walkthruism"
                ? <li><a href={subdomains.botforge.url} className="text-foreground/90 underline underline-offset-2">Botforge</a></li>
                : <li><a href={subdomains.walkthruism.url} className="text-foreground/90 underline underline-offset-2">Walkthruism</a></li>}
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-border/70 px-5 py-6 md:px-8">
          <p className="font-mono text-[11px] text-muted-foreground">© {year} Atokata · {site.brand}</p>
          <div className="flex items-center gap-4 font-mono text-[11px] text-muted-foreground">
            <a href={siteConfig.canonicalUrl + "/privacy"}>{t.nav.privacy}</a>
            <a href={siteConfig.canonicalUrl + "/terms"}>{t.nav.terms}</a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer site-footer--main">
      <div className="site-footer__grid">
        <div className="site-footer__identity">
          <span className="site-footer__eyebrow">PERSONAL ARCHIVE / {year}</span>
          <p className="site-footer__brand">{siteConfig.name}</p>
          <p>{t.footer.mainTagline}</p>
          <a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2">{siteConfig.canonicalHost}<span aria-hidden="true"> ↗</span></a>
        </div>
        <div className="site-footer__column">
          <h2>{t.nav.home}</h2>
          <ul>
            <li><Link to="/profile" className="text-foreground/90 underline underline-offset-2">{t.nav.profile}</Link></li>
            <li><Link to="/gallery" className="text-foreground/90 underline underline-offset-2">{t.nav.gallery}</Link></li>
            <li><Link to="/projects" className="text-foreground/90 underline underline-offset-2">{t.nav.projects}</Link></li>
            <li><Link to="/logbook" className="text-foreground/90 underline underline-offset-2">{t.nav.logbook}</Link></li>
            <li><Link to="/games" className="text-foreground/90 underline underline-offset-2">{t.nav.games}</Link></li>
          </ul>
        </div>
        <div className="site-footer__column">
          <h2>{t.footer.projectsTitle}</h2>
          <ul>
            {projects.map((project) => (
              <li key={project.slug}><a href={project.subdomain} className="text-foreground/90 underline underline-offset-2">{project.name} ↗</a></li>
            ))}
            <li><a href={subdomains.help.url} className="text-foreground/90 underline underline-offset-2">{t.nav.help} ↗</a></li>
          </ul>
        </div>
        <div className="site-footer__column">
          <h2>{t.nav.social}</h2>
          <ul>
            {socialPlatforms.slice(0, 5).map((item) => (
              <li key={item.id}>
                <a href={item.url} target="_blank" rel="noreferrer noopener" className="text-foreground/90 underline underline-offset-2">{item.name} ↗</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="site-footer__base">
        <span>© {year} {siteConfig.name} · {siteConfig.canonicalHost}</span>
        <div>
          <Link to="/privacy" className="text-foreground/90 underline underline-offset-2">{t.nav.privacy}</Link>
          <Link to="/terms" className="text-foreground/90 underline underline-offset-2">{t.nav.terms}</Link>
        </div>
      </div>
    </footer>
  );
}
