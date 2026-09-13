import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  CircleHelp,
  FolderKanban,
  Gamepad2,
  House,
  LifeBuoy,
  Search,
  Share2,
} from "lucide-react";
import { EcosystemLink } from "@/components/layout/ecosystem-link";
import type { SiteVariant } from "@/data/site";
import { cn } from "@/lib/utils";

const mainItems = [
  { to: "/", label: "Beranda", icon: House, kind: "internal" as const },
  { to: "/projects", label: "Proyek", icon: FolderKanban, kind: "internal" as const },
  { to: "/social", label: "Sosial", icon: Share2, kind: "internal" as const },
  { to: "/games", label: "Game", icon: Gamepad2, kind: "internal" as const },
  { to: "help", label: "Bantuan", icon: LifeBuoy, kind: "ecosystem" as const },
] as const;

const helpItems = [
  { to: "/help", label: "Beranda", icon: House },
  { to: "/help/faq", label: "FAQ", icon: CircleHelp },
  { to: "/help/search", label: "Cari", icon: Search },
  { to: "/help/status", label: "Status", icon: Activity },
  { to: "/help/contact", label: "Kontak", icon: LifeBuoy },
] as const;

export function MobileNav({ variant = "main" }: { variant?: SiteVariant }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (variant === "help") {
    return (
      <nav
        aria-label="Navigasi ponsel"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {helpItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === "/help"
                ? pathname === "/help" || pathname === "/help/"
                : pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground",
                    active && "text-foreground",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigasi ponsel"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {mainItems.map((item) => {
          const Icon = item.icon;
          if (item.kind === "ecosystem") {
            return (
              <li key={item.to}>
                <EcosystemLink
                  site="help"
                  className="flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground"
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {item.label}
                </EcosystemLink>
              </li>
            );
          }
          const active =
            item.to === "/"
              ? pathname === "/"
              : pathname === item.to || pathname.startsWith(`${item.to}/`);
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground",
                  active && "text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="size-5" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
