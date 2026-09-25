import { Link, useRouterState } from "@tanstack/react-router";
import { Search } from "lucide-react";
import {
  siteConfig,
  subdomains,
  type SiteVariant,
} from "@/data/site";
import { useUiStore } from "@/lib/ui-store";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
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

  const subtitle = (() => {
    switch (variant) {
      case "help":
        return t.help.subtitle;
      case "walkthruism":
        return t.walkthruism.subtitle;
      case "botforge":
        return t.botforge.subtitle;
      default:
        return t.home.tagline;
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
          { to: "/help/status", label: t.nav.status },
          { to: "/help/contact", label: t.nav.contact },
        ];
      case "walkthruism":
        return [
          { to: "/walkthruism", label: t.nav.home },
          { to: "/walkthruism/games", label: t.common.searchPrompt },
          { to: "/walkthruism/guides", label: t.walkthruism.guidesButton },
        ];
      case "botforge":
        return [{ to: "/botforge", label: t.nav.home }];
      default:
        return [
          { to: "/profile", label: t.nav.profile },
          { to: "/projects", label: t.nav.projects },
          { to: "/social", label: t.nav.social },
          { to: "/hobbies", label: t.nav.hobbies },
          { to: "/games", label: t.nav.games },
          { to: "/activity", label: t.nav.activity },
        ];
    }
  })();

  return (
    <header className="sticky top-0 z-30 border-b-2 border-border/80 bg-background/95 backdrop-blur-md">
      {/* Clean Top Ticker Strip */}
      <div className="border-b border-border/60 bg-secondary/40 px-4 py-1.5 text-center text-xs font-medium text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
            {brand.label}
          </span>
          <span className="text-muted-foreground/40">|</span>
          <span className="truncate max-w-[280px] sm:max-w-none">{subtitle}</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {t.common.online}
          </span>
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:px-6">
        <Link
          to={brand.to}
          className="flex items-center gap-2 text-xl font-black tracking-tight text-foreground transition-transform hover:scale-105"
          aria-label={brand.aria}
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-sm font-black text-white shadow-xs">
            A
          </span>
          <span className="bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
            {brand.label}
          </span>
        </Link>

        {variant !== "main" ? (
          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex">
            <span className="rounded-full bg-secondary px-2 py-0.5 font-bold uppercase tracking-wider text-[10px]">
              Atokata
            </span>
            <a
              href={siteConfig.canonicalUrl}
              className="rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground shadow-2xs hover:bg-secondary"
            >
              {t.nav.mainHub} ↗
            </a>
          </span>
        ) : null}

        <nav className="ml-4 hidden items-center gap-1.5 lg:flex" aria-label="Main Navigation">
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
                  "rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-150",
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            className="hidden min-w-44 justify-between rounded-full border-border/80 bg-card text-muted-foreground shadow-2xs hover:border-primary/50 md:inline-flex"
            onClick={() => setSearchOpen(true)}
            aria-keyshortcuts="/ Control+K"
          >
            <span className="flex items-center gap-2">
              <Search className="size-4 text-primary" />
              <span className="text-xs font-medium">{t.common.searchPlaceholder}</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                /
              </kbd>
              <kbd className="hidden lg:inline-block rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                Ctrl+K
              </kbd>
            </span>
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="rounded-full bg-card md:hidden"
            onClick={() => setSearchOpen(true)}
            aria-label={t.common.searchPrompt}
          >
            <Search className="size-4" />
          </Button>

          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
