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
      <footer className="mt-24 border-t border-border bg-background pb-20 lg:pb-12">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3 md:px-8">
          <div>
            <p className="text-base font-bold tracking-tight text-foreground">{subdomains.help.brand}</p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">
              {t.footer.helpTagline}
            </p>
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              <a href={siteConfig.canonicalUrl} className="underline underline-offset-2 hover:text-primary transition-colors">
                {siteConfig.canonicalHost}
              </a>
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-medium text-muted-foreground">
              {t.footer.helpNavTitle}
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              {helpNav.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-mono text-xs font-medium text-muted-foreground">
              {t.footer.ecosystemTitle}
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                  atokata.my.id · {t.nav.mainHub}
                </a>
              </li>
              <li>
                <a href={subdomains.walkthruism.url} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                  Walkthruism
                </a>
              </li>
              <li>
                <a href={subdomains.botforge.url} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                  Botforge
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-border/70 px-5 py-6 md:px-8">
          <p className="font-mono text-[11px] text-muted-foreground">
            © {year} Atokata · {subdomains.help.brand}
          </p>
          <div className="flex items-center gap-4 font-mono text-[11px] text-muted-foreground">
            <a href={`${siteConfig.canonicalUrl}/privacy`} className="transition-colors hover:text-foreground">
              {t.nav.privacy}
            </a>
            <a href={`${siteConfig.canonicalUrl}/terms`} className="transition-colors hover:text-foreground">
              {t.nav.terms}
            </a>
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
              Atokata Ecosystem ·{" "}
              <a href={siteConfig.canonicalUrl} className="text-foreground underline underline-offset-2 hover:text-primary transition-colors">
                {siteConfig.canonicalHost}
              </a>
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-medium text-muted-foreground">
              {t.footer.ecosystemTitle}
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a href={siteConfig.canonicalUrl} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                  {t.nav.mainHub} · atokata.my.id
                </a>
              </li>
              <li>
                <a href={subdomains.help.url} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                  {t.nav.help}
                </a>
              </li>
              {variant === "walkthruism" ? (
                <li>
                  <a href={subdomains.botforge.url} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                    Botforge
                  </a>
                </li>
              ) : (
                <li>
                  <a href={subdomains.walkthruism.url} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                    Walkthruism
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-border/70 px-5 py-6 md:px-8">
          <p className="font-mono text-[11px] text-muted-foreground">
            © {year} Atokata · {site.brand}
          </p>
          <div className="flex items-center gap-4 font-mono text-[11px] text-muted-foreground">
            <a href={`${siteConfig.canonicalUrl}/privacy`} className="transition-colors hover:text-foreground">
              {t.nav.privacy}
            </a>
            <a href={`${siteConfig.canonicalUrl}/terms`} className="transition-colors hover:text-foreground">
              {t.nav.terms}
            </a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="mt-24 border-t border-border bg-background pb-20 lg:pb-12">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <p className="text-base font-bold tracking-tight text-foreground">{siteConfig.name}</p>
          <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
            {t.footer.mainTagline}
          </p>
          <p className="mt-4 text-xs text-muted-foreground italic">{t.home.quote}</p>
        </div>

        <div>
          <p className="font-mono text-xs font-medium text-muted-foreground">
            {t.nav.home}
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link to="/profile" className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                {t.nav.profile}
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                {t.nav.gallery}
              </Link>
            </li>
            <li>
              <Link to="/logbook" className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                {t.nav.logbook}
              </Link>
            </li>
            <li>
              <Link to="/lab" className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                {t.nav.lab}
              </Link>
            </li>
            <li>
              <Link to="/hobbies" className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                {t.nav.hobbies}
              </Link>
            </li>
            <li>
              <Link to="/activity" className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                {t.nav.activity}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-xs font-medium text-muted-foreground">
            {t.footer.projectsTitle}
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {projects.map((project) => (
              <li key={project.slug}>
                <a href={project.subdomain} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                  {project.name}
                </a>
              </li>
            ))}
            <li>
              <a href={subdomains.help.url} className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors">
                {t.nav.help}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-xs font-medium text-muted-foreground">
            {t.nav.social}
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {socialPlatforms.slice(0, 4).map((item) => (
              <li key={item.id}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-foreground/90 underline underline-offset-2 hover:text-primary transition-colors"
                >
                  {item.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-border/70 px-5 py-6 md:px-8">
        <p className="font-mono text-[11px] text-muted-foreground">
          © {year} {siteConfig.name} · {siteConfig.canonicalHost}
        </p>
        <div className="flex items-center gap-4 font-mono text-[11px] text-muted-foreground">
          <Link to="/privacy" className="hover:text-foreground transition-colors">
            {t.nav.privacy}
          </Link>
          <Link to="/terms" className="hover:text-foreground transition-colors">
            {t.nav.terms}
          </Link>
        </div>
      </div>
    </footer>
  );
}
