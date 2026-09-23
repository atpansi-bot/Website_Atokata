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
import { ThemeToggle } from "@/components/layout/theme-toggle";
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

function subtitleFor(variant: SiteVariant): string {
  switch (variant) {
    case "help":
      return "お困りですか？問題解決＆サポート";
    case "walkthruism":
      return "全世界ゲーム大図鑑＆アーカイブ";
    case "botforge":
      return "実用ボット開発＆プロジェクト";
    default:
      return "クリエイター＆ポートフォリオ診断";
  }
}

export function Header({ variant = "main" }: { variant?: SiteVariant }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const brand = brandFor(variant);
  const subtitle = subtitleFor(variant);
  const items = navFor(variant);
  const showMainSearch = true;

  return (
    <header className="sticky top-0 z-30 border-b-2 border-border/80 bg-background/95 backdrop-blur-md">
      {/* Shindan Top Ticker / Header Strip */}
      <div className="border-b border-border/60 bg-gradient-to-r from-orange-50 via-pink-50 to-purple-50 px-4 py-1.5 text-center text-xs font-bold text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] font-black text-white">診断</span>
          <span className="text-foreground">{brand.label}</span>
          <span className="text-muted-foreground/60">|</span>
          <span>{subtitle}</span>
          <span className="hidden text-orange-500 sm:inline">✨ 100% ONLINE</span>
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:px-6">
        <Link
          to={brand.to}
          className="flex items-center gap-2 text-xl font-black tracking-tight text-foreground transition-transform hover:scale-105"
          aria-label={brand.aria}
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-sm font-black text-white shadow-sm">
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
              className="rounded-full border border-border bg-white px-2.5 py-1 text-xs font-semibold text-foreground shadow-xs hover:bg-secondary"
            >
              Hub utama ↗
            </a>
          </span>
        ) : null}

        <nav className="ml-4 hidden items-center gap-1.5 lg:flex" aria-label="Utama">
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
                    ? "bg-primary text-white shadow-sm"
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
          {showMainSearch ? (
            <>
              <Button
                variant="outline"
                className="hidden min-w-44 justify-between rounded-full border-border/80 bg-card text-muted-foreground shadow-xs hover:border-primary/50 md:inline-flex"
                onClick={() => setSearchOpen(true)}
                aria-keyshortcuts="/ Control+K"
              >
                <span className="flex items-center gap-2">
                  <Search className="size-4 text-primary" />
                  <span className="text-xs font-medium">Cari sesuatu...</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                    /
                  </kbd>
                  <kbd className="hidden lg:inline-block rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                    ⌘K
                  </kbd>
                </span>
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full bg-card md:hidden"
                onClick={() => setSearchOpen(true)}
                aria-label="Buka pencarian"
              >
                <Search className="size-4" />
              </Button>
            </>
          ) : null}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
