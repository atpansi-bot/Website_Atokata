import { Link, useRouterState } from "@tanstack/react-router";
import { Search } from "lucide-react";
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
  const isHub = variant === "main" || variant === "help";

  const brand = variant === "walkthruism"
    ? { label: "Walkthruism", to: "/walkthruism", aria: copy.brand.walkthruism.aria }
    : variant === "botforge"
      ? { label: "BotForge", to: "/botforge", aria: copy.brand.botforge.aria }
      : variant === "help"
        ? { label: "Atokata", to: "/help", aria: copy.brand.help.aria }
        : { label: siteConfig.name, to: "/", aria: copy.brand.main.aria };

  const hubItems: NavItem[] = [
    { href: siteConfig.canonicalUrl + "/#projects", label: t.nav.projects },
    { href: siteConfig.canonicalUrl + "/#gallery", label: t.nav.gallery },
    { href: siteConfig.canonicalUrl + "/#logbook", label: t.nav.logbook },
    { href: subdomains.help.url, label: t.nav.help },
    { href: subdomains.help.url + "/help/faq", label: t.nav.faq },
  ];

  const items: NavItem[] = isHub ? hubItems : variant === "walkthruism"
    ? [
        { to: "/walkthruism/games", label: t.nav.search },
        { to: "/walkthruism/guides", label: t.walkthruism.guidesButton },
        { to: "/walkthruism/library", label: t.nav.library },
        { to: "/walkthruism/updates", label: t.nav.updates },
        { to: "/walkthruism/calculator", label: t.nav.calculator },
        { to: "/walkthruism/taxonomy", label: t.nav.taxonomy },
      ]
    : [
        { href: "#toolbox", label: copy.botforge.workspace },
        { href: "#principles", label: copy.botforge.guidelines },
        { href: "#project-notes", label: copy.botforge.projectNotes },
      ];

  const crossLink = isHub ? null : { href: subdomains.help.url, label: t.nav.help };
  const showGlobalSearch = isHub || variant === "walkthruism";

  return (
    <header className="site-header" data-header-site={variant}>
      <div className="site-header__inner">
        <Link
          to={brand.to}
          className={`site-brand site-brand--${variant}`}
          aria-label={brand.aria}
        >
          {isHub ? (
            <img
              className="site-brand__wordmark site-brand__wordmark--atokata"
              src="/images/atokata-wordmark.webp"
              alt=""
              width={128}
              height={27}
            />
          ) : (
            {variant === "walkthruism" ? (
              <img
                className="site-brand__wordmark site-brand__wordmark--walkthruism"
                src="/images/walkthruism-wordmark.webp"
                alt=""
                width={260}
                height={45}
                fetchPriority="high"
              />
            ) : variant === "botforge" ? (
              <img
                className="site-brand__wordmark site-brand__wordmark--botforge"
                src="/images/botforge-wordmark.webp"
                alt=""
                width={260}
                height={83}
                fetchPriority="high"
              />
            ) : (
              <img
                className="site-brand__mascot"
                src="/images/atokata-mascot-compact.webp"
                alt=""
                width={32}
                height={32}
              />
            )}
          )}
        </Link>

        <nav className="site-header__nav" aria-label={copy.headerNavigation[variant]}>
          {items.map((item) => {
            const active = item.to
              ? pathname === item.to || pathname.startsWith(item.to + "/")
              : false;
            return item.href ? (
              <a key={item.href + item.label} href={item.href} className="site-header__nav-link">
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
          {crossLink ? <a className="site-header__crosslink" href={crossLink.href}>{crossLink.label}</a> : null}
          <LanguageSwitcher variant={variant} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
