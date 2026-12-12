import { Link } from "@tanstack/react-router";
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
            <a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2">{siteConfig.canonicalHost} ↗</a>
          </div>
          <div className="site-footer__column">
            <h2>{t.footer.helpNavTitle}</h2>
            <ul>{helpNav.map((item) => <li key={item.to}><Link to={item.to}>{item.label}</Link></li>)}</ul>
          </div>
          <div className="site-footer__column">
            <h2>{t.footer.ecosystemTitle}</h2>
            <ul>
              <li><a href={subdomains.walkthruism.url}>Walkthruism ↗</a></li>
              <li><a href={subdomains.botforge.url}>Botforge ↗</a></li>
              <li><a href={siteConfig.canonicalUrl}>Atokata ↗</a></li>
            </ul>
          </div>
        </div>
        <div className="site-footer__base"><span>© {year} Atokata</span><div><a href={siteConfig.canonicalUrl + "/privacy"}>{t.nav.privacy}</a><a href={siteConfig.canonicalUrl + "/terms"}>{t.nav.terms}</a></div></div>
      </footer>
    );
  }

  if (variant === "walkthruism" || variant === "botforge") {
    const site = subdomains[variant];
    const tagline = variant === "walkthruism" ? t.footer.walkthruismTagline : t.footer.botforgeTagline;
    return (
      <footer className="mt-24 border-t border-border bg-background pb-20 lg:pb-12">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2 md:px-8">
          <div><p className="text-base font-bold tracking-tight text-foreground">{site.brand}</p><p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">{tagline}</p><p className="mt-4 font-mono text-xs text-muted-foreground">Atokata Ecosystem · <a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2">{siteConfig.canonicalHost}</a></p></div>
          <div><p className="font-mono text-xs font-medium text-muted-foreground">{t.footer.ecosystemTitle}</p><ul className="mt-3 space-y-2 text-xs"><li><a href={siteConfig.canonicalUrl}>{t.nav.mainHub} · atokata.my.id</a></li><li><a href={subdomains.help.url}>{t.nav.help}</a></li>{variant === "walkthruism" ? <li><a href={subdomains.botforge.url}>Botforge</a></li> : <li><a href={subdomains.walkthruism.url}>Walkthruism</a></li>}</ul></div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-border/70 px-5 py-6 md:px-8"><p className="font-mono text-[11px] text-muted-foreground">© {year} Atokata · {site.brand}</p><div className="flex items-center gap-4 font-mono text-[11px] text-muted-foreground"><a href={siteConfig.canonicalUrl + "/privacy"}>{t.nav.privacy}</a><a href={siteConfig.canonicalUrl + "/terms"}>{t.nav.terms}</a></div></div>
      </footer>
    );
  }

  const discover = [
    { label: t.nav.profile, to: "/profile" as const },
    { label: t.nav.gallery, to: "/gallery" as const },
    { label: t.nav.logbook, to: "/logbook" as const },
  ];
  const social = [
    { label: "Discord", url: socialPlatforms.find((item) => item.id === "discord")!.url },
    { label: "GitHub", url: socialPlatforms.find((item) => item.id === "github")!.url },
    { label: "Instagram · Art", url: socialPlatforms.find((item) => item.id === "instagram-art")!.url },
  ];

  return (
    <footer className="site-footer site-footer--main template-footer">
      <div className="site-footer__grid">
        <div className="site-footer__identity">
          <p className="site-footer__brand"><span className="template-footer__mark">a</span>Atokata</p>
          <p>Projects, field notes, and visual studies.</p>
        </div>
        <div className="site-footer__column"><h2>DISCOVER</h2><ul>{discover.map((item) => <li key={item.to}><Link to={item.to}>{item.label}</Link></li>)}</ul></div>
        <div className="site-footer__column"><h2>PROJECTS</h2><ul><li><a href={subdomains.walkthruism.url}>Walkthruism ↗</a></li><li><a href={subdomains.botforge.url}>Botforge ↗</a></li><li><a href={subdomains.help.url}>Help ↗</a></li></ul></div>
        <div className="site-footer__column"><h2>SOCIAL</h2><ul>{social.map((item) => <li key={item.label}><a href={item.url} target="_blank" rel="noreferrer noopener">{item.label} ↗</a></li>)}</ul></div>
      </div>
      <div className="site-footer__base"><span>© {year} Atokata · {siteConfig.canonicalHost}</span><div><Link to="/privacy">{t.nav.privacy}</Link><Link to="/terms">{t.nav.terms}</Link></div></div>
    </footer>
  );
}
