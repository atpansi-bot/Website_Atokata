import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  BookText,
  Calculator,
  CircleHelp,
  Code2,
  FolderKanban,
  Gamepad2,
  House,
  Image as ImageIcon,
  LifeBuoy,
  Search,
  Tags,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { SiteVariant } from "@/data/site";
import { useI18n } from "@/lib/i18n";
import { getSiteNavigationCopy } from "@/lib/navigation-copy";
import { cn } from "@/lib/utils";

export function MobileNav({ variant = "main" }: { variant?: SiteVariant }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t, lang } = useI18n();
  const copy = getSiteNavigationCopy(lang);

  if (variant === "botforge") {
    return (
      <nav
        aria-label={copy.mobileNavigation.botforge}
        data-mobile-nav-site="botforge"
        className="site-mobile-nav fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="site-mobile-nav__items grid grid-cols-3">
          <li>
            <a className="site-mobile-nav__link" href="#toolbox">
              <Wrench className="site-mobile-nav__icon" aria-hidden="true" />
              <span>{copy.botforge.workspace}</span>
            </a>
          </li>
          <li>
            <a className="site-mobile-nav__link" href="#principles">
              <ShieldCheck className="site-mobile-nav__icon" aria-hidden="true" />
              <span>{copy.botforge.guidelines}</span>
            </a>
          </li>
          <li>
            <a className="site-mobile-nav__link" href="#project-notes">
              <Code2 className="site-mobile-nav__icon" aria-hidden="true" />
              <span>{copy.botforge.project}</span>
            </a>
          </li>
        </ul>
      </nav>
    );
  }

  const mainItems = [
    { to: "/", label: t.nav.home, icon: House },
    { to: "/gallery", label: t.nav.gallery, icon: ImageIcon },
    { to: "/logbook", label: t.nav.logbook, icon: BookText },
    { to: "/projects", label: t.nav.projects, icon: FolderKanban },
    { to: "/games", label: t.nav.games, icon: Gamepad2 },
  ] as const;

  const helpItems = [
    { to: "/help", label: t.nav.home, icon: House },
    { to: "/help/faq", label: t.nav.faq, icon: CircleHelp },
    { to: "/help/search", label: t.nav.search, icon: Search },
    { to: "/help/status", label: t.nav.status, icon: Activity },
    { to: "/help/contact", label: t.nav.contact, icon: LifeBuoy },
  ] as const;

  const walkthruismItems = [
    { to: "/walkthruism", label: t.nav.home, icon: House },
    { to: "/walkthruism/games", label: t.nav.search, icon: Search },
    { to: "/walkthruism/guides", label: t.walkthruism.guidesButton, icon: BookText },
    { to: "/walkthruism/calculator", label: t.nav.calculator, icon: Calculator },
    { to: "/walkthruism/taxonomy", label: t.nav.taxonomy, icon: Tags },
  ] as const;

  const items =
    variant === "help"
      ? helpItems
      : variant === "walkthruism"
        ? walkthruismItems
        : mainItems;

  return (
    <nav
      aria-label={copy.mobileNavigation[variant]}
      data-mobile-nav-site={variant}
      className="site-mobile-nav fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className={cn("site-mobile-nav__items grid", variant === "walkthruism" ? "grid-cols-5" : "grid-cols-5")}>
        {items.map((item) => {
          const Icon = item.icon;
          const exactOnly =
            item.to === "/" || item.to === "/help" || item.to === "/walkthruism";
          const active = exactOnly
            ? pathname === item.to || pathname === `${item.to}/`
            : pathname === item.to || pathname.startsWith(`${item.to}/`);
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                className={cn(
                  "site-mobile-nav__link flex min-h-13 flex-col items-center justify-center gap-1 font-medium transition-colors",
                  variant === "walkthruism" ? "text-[10px]" : "text-[11px]",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="site-mobile-nav__icon size-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
