import { Link } from "@tanstack/react-router";
import { projects } from "@/data/projects";
import { helpNav, siteConfig, subdomains, type SiteVariant } from "@/data/site";
import { socialPlatforms } from "@/data/social";

export function Footer({ variant = "main" }: { variant?: SiteVariant }) {
  const year = new Date().getFullYear();

  if (variant === "help") {
    return (
      <footer className="mt-20 border-t border-border pb-24 lg:pb-10">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3 md:px-6">
          <div>
            <p className="font-serif text-2xl">{subdomains.help.brand}</p>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">{subdomains.help.tagline}</p>
            <p className="mt-4 text-xs text-muted-foreground">
              Bagian dari ekosistem{" "}
              <a href={siteConfig.canonicalUrl} className="underline-offset-2 hover:underline">
                Atokata
              </a>
              .
            </p>
          </div>
          <div>
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">Bantuan</p>
            <ul className="mt-3 space-y-2 text-sm">
              {helpNav.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">Ekosistem</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href={siteConfig.canonicalUrl} className="hover:text-primary">
                  atokata.my.id
                </a>
              </li>
              <li>
                <a href={subdomains.walkthruism.url} className="hover:text-primary">
                  Walkthruism
                </a>
              </li>
              <li>
                <a href={subdomains.botforge.url} className="hover:text-primary">
                  Botforge
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-6 text-xs text-muted-foreground md:px-6">
          © {year} Atokata · Help Center
        </p>
      </footer>
    );
  }

  if (variant === "walkthruism" || variant === "botforge") {
    const site = subdomains[variant];
    return (
      <footer className="mt-20 border-t border-border pb-24 lg:pb-10">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2 md:px-6">
          <div>
            <p className="font-serif text-2xl">{site.brand}</p>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">{site.tagline}</p>
            <p className="mt-4 text-xs text-muted-foreground">
              Proyek publik dalam ekosistem{" "}
              <a href={siteConfig.canonicalUrl} className="underline-offset-2 hover:underline">
                Atokata
              </a>
              .
            </p>
          </div>
          <div>
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">Ekosistem</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href={siteConfig.canonicalUrl} className="hover:text-primary">
                  Hub utama — atokata.my.id
                </a>
              </li>
              <li>
                <a href={subdomains.help.url} className="hover:text-primary">
                  Help Center
                </a>
              </li>
              {variant === "walkthruism" ? (
                <li>
                  <a href={subdomains.botforge.url} className="hover:text-primary">
                    Botforge
                  </a>
                </li>
              ) : (
                <li>
                  <a href={subdomains.walkthruism.url} className="hover:text-primary">
                    Walkthruism
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-6 text-xs text-muted-foreground md:px-6">
          © {year} Atokata · {site.brand}
        </p>
      </footer>
    );
  }

  return (
    <footer className="mt-20 border-t border-border pb-24 lg:pb-10">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4 md:px-6">
        <div>
          <p className="font-serif text-2xl">{siteConfig.name}</p>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">{siteConfig.tagline}</p>
        </div>
        <div>
          <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">Proyek</p>
          <ul className="mt-3 space-y-2 text-sm">
            {projects.map((project) => (
              <li key={project.slug}>
                <a href={project.subdomain} className="hover:text-primary">
                  {project.name}
                </a>
              </li>
            ))}
            <li>
              <a href={subdomains.help.url} className="hover:text-primary">
                Help Center
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">Sosial</p>
          <ul className="mt-3 space-y-2 text-sm">
            {socialPlatforms.slice(0, 6).map((platform) => (
              <li key={platform.id}>
                <Link
                  to="/social/$platform"
                  params={{ platform: platform.id }}
                  className="hover:text-primary"
                >
                  {platform.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">Situs</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/privacy" className="hover:text-primary">
                Privasi
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-primary">
                Ketentuan
              </Link>
            </li>
            <li>
              <a href={`${subdomains.help.url}/status`} className="hover:text-primary">
                Status
              </a>
            </li>
            <li>
              <a href={`${subdomains.help.url}/contact`} className="hover:text-primary">
                Kontak
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-6 text-xs text-muted-foreground md:px-6">
        © {year} Atokata. Semua tautan sosial mengarah ke URL kanonik yang tercantum di situs ini.
      </p>
    </footer>
  );
}
