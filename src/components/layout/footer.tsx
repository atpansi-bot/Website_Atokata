import { siteConfig, subdomains, type SiteVariant } from "@/data/site";
import { socialPlatforms } from "@/data/social";
import { useI18n } from "@/lib/i18n";

export function Footer({ variant = "main" }: { variant?: SiteVariant }) {
  const year = new Date().getFullYear();
  const { t } = useI18n();
  const isHub = variant === "main" || variant === "help";

  if (isHub) {
    const links: { href: string; label: string; external?: boolean }[] = [
      { href: siteConfig.canonicalUrl, label: "Atokata" },
      { href: siteConfig.canonicalUrl + "/projects", label: t.nav.projects },
      { href: siteConfig.canonicalUrl + "/gallery", label: t.nav.gallery },
      { href: siteConfig.canonicalUrl + "/logbook", label: t.nav.logbook },
      { href: subdomains.help.url, label: t.nav.help },
      { href: subdomains.help.url + "/help/faq", label: t.nav.faq },
      { href: subdomains.help.url + "/help/status", label: t.nav.status },
      { href: subdomains.help.url + "/help/contact", label: t.nav.contact },
      { href: subdomains.walkthruism.url, label: "Walkthruism" },
      { href: subdomains.botforge.url, label: "BotForge" },
      { href: socialPlatforms.find((item) => item.id === "instagram-art")?.url ?? siteConfig.canonicalUrl, label: "Instagram", external: true },
    ];

    return (
      <footer className="site-footer clean-footer" data-footer-site={variant}>
        <div className="clean-footer__inner">
          <a href={siteConfig.canonicalUrl} className="clean-footer__brand">Atokata</a>
          <nav className="clean-footer__links" aria-label="Atokata navigation">
            {links.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer noopener" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="clean-footer__legal">
            <span className="clean-footer__year">© {year}</span>
            <a href={siteConfig.canonicalUrl + "/privacy"}>{t.nav.privacy}</a>
            <a href={siteConfig.canonicalUrl + "/terms"}>{t.nav.terms}</a>
          </div>
        </div>
      </footer>
    );
  }

  if (variant === "walkthruism" || variant === "botforge") {
    const site = subdomains[variant];
    const counterpart = variant === "walkthruism" ? subdomains.botforge : subdomains.walkthruism;
    const tagline = variant === "walkthruism" ? t.footer.walkthruismTagline : t.footer.botforgeTagline;

    return (
      <footer className={`site-footer product-footer product-footer--${variant}`} data-footer-site={variant}>
        <div className="product-footer__inner">
          <div className="product-footer__identity">
            <span className="product-footer__eyebrow">Atokata / Digital products</span>
            <strong>{site.brand}</strong>
            <p>{tagline}</p>
            <a href={siteConfig.canonicalUrl} className="product-footer__home">
              Atokata home <span aria-hidden="true">↗</span>
            </a>
          </div>

          <nav className="product-footer__ecosystem" aria-label={t.footer.ecosystemTitle}>
            <span className="product-footer__eyebrow">{t.footer.ecosystemTitle}</span>
            <a href={subdomains.help.url}>{t.nav.help}</a>
            <a href={counterpart.url}>{counterpart.brand}</a>
            <a href={siteConfig.canonicalUrl + "/projects"}>{t.nav.projects}</a>
          </nav>

          <div className="product-footer__legal">
            <span>© {year} Atokata / {site.brand}</span>
            <div>
              <a href={siteConfig.canonicalUrl + "/privacy"}>{t.nav.privacy}</a>
              <a href={siteConfig.canonicalUrl + "/terms"}>{t.nav.terms}</a>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return null;
}
