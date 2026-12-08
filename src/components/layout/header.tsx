import { Link, useRouterState } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { siteConfig, subdomains, type SiteVariant } from "@/data/site";
import { useUiStore } from "@/lib/ui-store";
import { useI18n } from "@/lib/i18n";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { cn } from "@/lib/utils";

type NavItem = { to: string; label: string };

export function Header({ variant = "main" }: { variant?: SiteVariant }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const { t } = useI18n();

  const brand = (() => {
    switch (variant) {
      case "help":
        return {
          label: subdomains.help.brand,
          to: "/help",
          aria: `${subdomains.help.brand} - Help`,
        };
      case "walkthruism":
        return {
          label: subdomains.walkthruism.brand,
          to: "/walkthruism",
          aria: `${subdomains.walkthruism.brand} - Archive`,
        };
      case "botforge":
        return {
          label: subdomains.botforge.brand,
          to: "/botforge",
          aria: `${subdomains.botforge.brand} - Bots`,
        };
      default:
        return {
          label: siteConfig.name,
          to: "/",
          aria: `${siteConfig.name} - Home`,
        };
    }
  })();

  const items: NavItem[] = (() => {
    switch (variant) {
      case "help":
        return [
          { to: "/help", label: t.nav.home },
          { to: "/help/faq", label: t.nav.faq },
          { to: "/help/troubleshooting", label: t.nav.troubleshooting },
          { to: "/help/projects", label: t.nav.projects },
          { to: "/help/contact", label: t.nav.contact },
        ];
      case "walkthruism":
        return [
          { to: "/walkthruism", label: t.nav.home },
          { to: "/walkthruism/games", label: t.nav.search },
          { to: "/walkthruism/guides", label: t.walkthruism.guidesButton },
          { to: "/walkthruism/calculator", label: t.nav.calculator },
          { to: "/walkthruism/taxonomy", label: t.nav.taxonomy },
        ];
      case "botforge":
        return [{ to: "/botforge", label: t.nav.home }];
      default:
        return [
          { to: "/profile", label: t.nav.profile },
          { to: "/gallery", label: t.nav.gallery },
          { to: "/projects", label: t.nav.projects },
          { to: "/logbook", label: t.nav.logbook },
          { to: "/games", label: t.nav.games },
        ];
    }
  })();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 md:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <div className="flex items-baseline gap-3 shrink-0">
          <Link
            to={brand.to}
            className="text-base font-bold tracking-tight text-foreground transition-colors hover:text-primary whitespace-nowrap shrink-0"
            aria-label={brand.aria}
          >
            {brand.label}
          </Link>
          {variant !== "main" ? (
            <a
              href={siteConfig.canonicalUrl}
              className="hidden sm:inline-block font-mono text-xs text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              / {t.nav.mainHub}
            </a>
          ) : null}
        </div>

        {/* Zone 2: Clean Single-Line Text Navigation */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main Navigation">
          {items.map((item) => {
            const active =
              item.to === "/" || item.to === "/help" || item.to === "/walkthruism" || item.to === "/botforge"
                ? pathname === item.to
                : pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0",
                  active
                    ? "text-foreground after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Minimal Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-keyshortcuts="/ Control+K"
            aria-label={t.common.searchPrompt}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs text-muted-foreground transition-colors hover:border-foreground/35 hover:text-foreground whitespace-nowrap shrink-0"
          >
            <Search className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline font-medium">{t.common.searchPrompt}</span>
            <kbd className="hidden lg:inline-block font-mono text-[10px] text-muted-foreground/80">
              /
            </kbd>
          </button>

          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
