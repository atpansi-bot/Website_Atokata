import { Link, useRouterState } from "@tanstack/react-router";
import { Search } from "lucide-react";
import {
  botforgeNav,
  helpNav,
  mainNav,
  siteConfig,
  subdomains,
  walkthruismNav,
  type SiteVariant,
} from "@/data/site";
import { useUiStore } from "@/lib/ui-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NavItem = { to: string; label: string };

function navFor(variant: SiteVariant): NavItem[] {
  switch (variant) {
    case "help":
      return [...helpNav];
    case "walkthruism":
      return [...walkthruismNav];
    case "botforge":
      return [...botforgeNav];
    default:
      return [...mainNav];
  }
}

function brandFor(variant: SiteVariant): { label: string; to: string; aria: string } {
  switch (variant) {
    case "help":
      return {
        label: subdomains.help.brand,
        to: "/help",
        aria: "Help Center Atokata, kembali ke beranda bantuan",
      };
    case "walkthruism":
      return {
        label: subdomains.walkthruism.brand,
        to: "/walkthruism",
        aria: "Walkthruism, kembali ke beranda proyek",
      };
    case "botforge":
      return {
        label: subdomains.botforge.brand,
        to: "/botforge",
        aria: "Botforge, kembali ke beranda proyek",
      };
    default:
      return {
        label: siteConfig.name,
        to: "/",
        aria: "Atokata, kembali ke beranda",
      };
  }
}

export function Header({ variant = "main" }: { variant?: SiteVariant }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const brand = brandFor(variant);
  const items = navFor(variant);
  const showMainSearch = variant === "main" || variant === "help";

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 md:px-6">
        <Link
          to={brand.to}
          className="font-serif text-xl tracking-tight text-foreground"
          aria-label={brand.aria}
        >
          {brand.label}
        </Link>

        {variant !== "main" ? (
          <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:inline-flex">
            <span className="tracking-[0.16em] uppercase">Atokata</span>
            <a
              href={siteConfig.canonicalUrl}
              className="rounded-md px-2 py-1 hover:bg-secondary hover:text-foreground"
            >
              Hub utama
            </a>
          </span>
        ) : null}

        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Utama">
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
                  "rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground",
                  active && "text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {showMainSearch ? (
            <>
              <Button
                variant="outline"
                className="hidden min-w-44 justify-between text-muted-foreground md:inline-flex"
                onClick={() => setSearchOpen(true)}
                aria-keyshortcuts="/ Control+K"
              >
                <span className="flex items-center gap-2">
                  <Search className="size-4" />
                  Cari
                </span>
                <kbd className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px]">/</kbd>
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden"
                onClick={() => setSearchOpen(true)}
                aria-label="Buka pencarian"
              >
                <Search className="size-4" />
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
