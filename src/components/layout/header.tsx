import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Search } from "lucide-react";
import { siteConfig, subdomains, type SiteVariant } from "@/data/site";
import { useUiStore } from "@/lib/ui-store";
import { useI18n } from "@/lib/i18n";
import { getSiteNavigationCopy } from "@/lib/navigation-copy";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

type NavItem = { to?: string; href?: string; label: string };

export function Header({ variant = "main" }: { variant?: SiteVariant }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const { t, lang } = useI18n();
  const copy = getSiteNavigationCopy(lang);

  const brand =
    variant === "help"
      ? {
          label: "Atokata",
          descriptor: copy.brand.help.descriptor,
          to: "/help",
          aria: copy.brand.help.aria,
        }
      : variant === "walkthruism"
        ? {
            label: "Walkthruism",
            descriptor: copy.brand.walkthruism.descriptor,
            to: "/walkthruism",
            aria: copy.brand.walkthruism.aria,
          }
        : variant === "botforge"
          ? {
              label: "Botforge",
              descriptor: copy.brand.botforge.descriptor,
              to: "/botforge",
              aria: copy.brand.botforge.aria,
            }
          : {
              label: siteConfig.name,
              descriptor: copy.brand.main.descriptor,
              to: "/",
              aria: copy.brand.main.aria,
            };

  const items: NavItem[] = (() => {
    switch (variant) {
      case "help":
        return [
          { to: "/help/faq", label: t.nav.faq },
          { to: "/help/status", label: t.nav.status },
          { to: "/help/contact", label: t.nav.contact },
        ];
      case "walkthruism":
        return [
          { to: "/walkthruism/games", label: t.nav.search },
          { to: "/walkthruism/guides", label: t.walkthruism.guidesButton },
          { to: "/walkthruism/library", label: t.nav.library },
          { to: "/walkthruism/updates", label: t.nav.updates },
          { to: "/walkthruism/calculator", label: t.nav.calculator },
          { to: "/walkthruism/taxonomy", label: t.nav.taxonomy },
        ];
      case "botforge":
        return [
          { href: "#toolbox", label: copy.botforge.workspace },
          { href: "#principles", label: copy.botforge.guidelines },
          { href: "#project-notes", label: copy.botforge.projectNotes },
        ];
      default:
        return [
          { href: "/#projects", label: t.nav.projects },
          { href: "/#gallery", label: t.nav.gallery },
          { href: "/#logbook", label: t.nav.logbook },
          { href: subdomains.help.url, label: t.nav.help },
        ];
    }
  })();

  const crossLink =
    variant === "help"
      ? { href: siteConfig.canonicalUrl, label: "Atokata" }
      : variant === "main"
        ? null
        : { href: subdomains.help.url, label: t.nav.help };
  const showGlobalSearch = variant === "walkthruism";

  return (
    <header className="site-header" data-header-site={variant}>
      <div className="site-header__inner">
        <Link to={brand.to} className="site-brand" aria-label={brand.aria}>
          {variant === "main" ? (
            <img
              className="site-brand__wordmark"
              src="/images/atokata-wordmark.webp"
              alt=""
              width={128}
              height={27}
            />
          ) : (
            <>
              <span className="site-brand__mark" aria-hidden="true">
                {variant === "walkthruism" || variant === "botforge" ? (
                  <>
                    <i />
                    <i />
                    <i />
                  </>
                ) : (
                  <img
                    className="site-brand__mascot"
                    src="/images/atokata-mascot-compact.webp"
                    alt=""
                    width={32}
                    height={32}
                  />
                )}
              </span>
              <span className="site-brand__wording">
                <strong>{brand.label}</strong>
                <small>{brand.descriptor}</small>
              </span>
            </>
          )}
        </Link>
        <nav className="site-header__nav" aria-label={copy.headerNavigation[variant]}>
          {items.map((item) => {
            const active = item.to
              ? item.to === "/"
                ? pathname === "/"
                : pathname === item.to || pathname.startsWith(item.to + "/")
              : false;
            return item.href ? (
              <a
                key={item.href + item.label}
                href={item.href}
                className="site-header__nav-link"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.to}
                to={item.to!}
                className={"site-header__nav-link" + (active ? " is-active" : "")}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="site-header__tools">
          {showGlobalSearch ? (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-keyshortcuts="/ Control+K"
              aria-label={t.common.searchPrompt}
              className="site-header__search"
            >
              <Search aria-hidden="true" />
              <span>{t.common.searchPrompt}</span>
              <kbd>/</kbd>
            </button>
          ) : null}
          {crossLink ? (
            <a className="site-header__crosslink" href={crossLink.href}>
              <span>{crossLink.label}</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          ) : null}
          <LanguageSwitcher variant={variant} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
