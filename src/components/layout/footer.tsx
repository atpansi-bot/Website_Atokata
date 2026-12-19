import { Link } from "@tanstack/react-router";
import { siteConfig, subdomains, type SiteVariant } from "@/data/site";
import { socialPlatforms } from "@/data/social";
import { useI18n } from "@/lib/i18n";

export function Footer({ variant = "main" }: { variant?: SiteVariant }) {
  const year = new Date().getFullYear();
  const { t } = useI18n();

  if (variant === "main" || variant === "help") {
    const isHelp = variant === "help";
    return (
      <footer className="site-footer clean-footer">
        <div className="clean-footer__inner">
          <Link
            to={isHelp ? "/help" : "/"}
            className="clean-footer__brand"
          >
            {isHelp ? "Atokata Help" : "Atokata"}
          </Link>
          <nav className="clean-footer__links" aria-label="Footer">
            {isHelp ? (
              <>
                <Link to="/help/faq">FAQ</Link>
                <Link to="/help/status">{t.nav.status}</Link>
                <Link to="/help/contact">{t.nav.contact}</Link>
                <a href={siteConfig.canonicalUrl}>Atokata</a>
                <a href={subdomains.walkthruism.url}>Walkthruism</a>
                <a href={subdomains.botforge.url}>Botforge</a>
              </>
            ) : (
              <>
                <Link to="/profile">{t.nav.profile}</Link>
                <a href={subdomains.help.url}>Help</a>
                <a href={subdomains.walkthruism.url}>Walkthruism</a>
                <a href={subdomains.botforge.url}>Botforge</a>
                <a href={socialPlatforms.find((item) => item.id === "instagram-art")!.url} target="_blank" rel="noreferrer noopener">Instagram</a>
              </>
            )}
          </nav>
          <div className="clean-footer__legal">
            <span className="clean-footer__year">© {year}</span>
            {!isHelp ? <><Link to="/privacy">{t.nav.privacy}</Link><Link to="/terms">{t.nav.terms}</Link></> : null}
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
              <li><a href={siteConfig.canonicalUrl}>{t.nav.mainHub} · atokata.my.id</a></li>
              <li><a href={subdomains.help.url}>{t.nav.help}</a></li>
              {variant === "walkthruism" ? <li><a href={subdomains.botforge.url}>Botforge</a></li> : <li><a href={subdomains.walkthruism.url}>Walkthruism</a></li>}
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

  return null;
}
