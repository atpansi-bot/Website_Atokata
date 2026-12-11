import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Search } from "lucide-react";
import { siteConfig, subdomains, type SiteVariant } from "@/data/site";
import { useUiStore } from "@/lib/ui-store";
import { useI18n } from "@/lib/i18n";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

type NavItem = { to?: string; href?: string; label: string };

export function Header({ variant = "main" }: { variant?: SiteVariant }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const { t } = useI18n();

  const brand = variant === "help"
    ? { label: "Atokata", descriptor: "HELP CENTER", to: "/help", aria: "Atokata Help Center" }
    : variant === "walkthruism"
      ? { label: "Walkthruism", descriptor: "GAME REFERENCE", to: "/walkthruism", aria: "Walkthruism Game Reference" }
      : variant === "botforge"
        ? { label: "Botforge", descriptor: "DISCORD UTILITIES", to: "/botforge", aria: "Botforge Discord Utilities" }
        : { label: siteConfig.name, descriptor: "PERSONAL ARCHIVE", to: "/", aria: "Atokata Personal Archive" };

  const items: NavItem[] = (() => {
    switch (variant) {
      case "help":
        return [
          { to: "/help", label: t.nav.home },
          { to: "/help/faq", label: t.nav.faq },
          { to: "/help/troubleshooting", label: t.nav.troubleshooting },
          { to: "/help/contact", label: t.nav.contact },
        ];
      case "walkthruism":
        return [
          { to: "/walkthruism/games", label: t.nav.search },
          { to: "/walkthruism/guides", label: t.walkthruism.guidesButton },
          { to: "/walkthruism/updates", label: t.nav.updates },
          { to: "/walkthruism/calculator", label: t.nav.calculator },
          { to: "/walkthruism/taxonomy", label: t.nav.taxonomy },
        ];
      case "botforge":
        return [
          { href: "#toolbox", label: "Workspace" },
          { href: "#principles", label: "Guidelines" },
          { href: "#project-notes", label: "Project notes" },
        ];
      default:
        return [
          { to: "/", label: t.nav.home },
          { to: "/gallery", label: t.nav.gallery },
          { to: "/projects", label: t.nav.projects },
          { to: "/logbook", label: t.nav.logbook },
          { to: "/games", label: t.nav.games },
        ];
    }
  })();

  const crossLink = variant === "help"
    ? { href: siteConfig.canonicalUrl, label: t.nav.mainHub }
    : { href: subdomains.help.url, label: t.nav.help };
  const statusLabel = t.help.statusButton;
  const showGlobalSearch = variant === "main" || variant === "walkthruism";

  return (
    <header className="site-header" data-header-site={variant}>
      <div className="site-header__inner">
        <Link to={brand.to} className="site-brand" aria-label={brand.aria}>
          <span className="site-brand__mark" aria-hidden="true">{variant === "walkthruism" || variant === "botforge" ? <><i /><i /><i /></> : "a"}</span>
          <span className="site-brand__wording">
            <strong>{brand.label}</strong>
            <small>{brand.descriptor}</small>
          </span>
        </Link>

        <nav className="site-header__nav" aria-label={
          variant === "help" ? "Help Center Navigation" :
          variant === "walkthruism" ? "Walkthruism Navigation" :
          variant === "botforge" ? "Botforge Navigation" : "Main Navigation"
        }>
          {items.map((item) => {
            const active = item.to
              ? item.to === "/"
                ? pathname === item.to
                : pathname === item.to || pathname.startsWith(item.to + "/")
              : false;
            return item.href ? (
              <a key={item.href} href={item.href} className="site-header__nav-link">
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
              <Search aria-hidden="true" /><span>{t.common.searchPrompt}</span><kbd>/</kbd>
            </button>
          ) : null}
          <a className="site-header__crosslink" href={crossLink.href}>
            <span>{crossLink.label}</span><ArrowUpRight aria-hidden="true" />
          </a>
          {variant === "help" ? (
            <Link to="/help/status" className="site-header__status">{statusLabel}</Link>
          ) : null}
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
