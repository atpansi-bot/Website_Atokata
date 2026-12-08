import { useState, useEffect } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  isExternal?: boolean;
}

export interface NavigationProps {
  brand?: {
    name: string;
    href: string;
    subtitle?: string;
  };
  items: NavItem[];
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Reusable, accessible Navigation component.
 * - Semantic <header> and <nav>
 * - Clean typographic links with subtle active border indicators
 * - Mobile responsive drawer toggle with Esc key support
 */
export function Navigation({ brand, items, actions, className = "" }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className={`sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md ${className}`}>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-6">
        {/* Brand */}
        {brand && (
          <div className="flex items-center gap-2">
            <Link
              to={brand.href as any}
              className="flex items-baseline gap-2 font-serif text-lg font-bold tracking-tight text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
            >
              <span>{brand.name}</span>
              {brand.subtitle && (
                <span className="text-xs font-normal text-muted-foreground hidden sm:inline">
                  {brand.subtitle}
                </span>
              )}
            </Link>
          </div>
        )}

        {/* Desktop Nav Items */}
        <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-6 text-sm">
          {items.map((item) => {
            const isActive = location.pathname === item.href || (item.href !== "/" && location.pathname.startsWith(item.href));
            const Icon = item.icon;

            return item.isExternal ? (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noreferrer noopener"
                className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
              >
                {Icon && <Icon className="h-4 w-4" />}
                <span>{item.label}</span>
              </a>
            ) : (
              <Link
                key={item.href}
                to={item.href as any}
                className={`inline-flex items-center gap-1.5 transition-colors py-1 border-b-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary ${
                  isActive
                    ? "border-primary font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                }`}
              >
                {Icon && <Icon className="h-4 w-4" />}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions & Mobile Trigger */}
        <div className="flex items-center gap-2">
          {actions}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="md:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border/80 bg-card text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-b border-border bg-background p-4 shadow-lg animate-in slide-in-from-top-2 duration-200"
        >
          <nav aria-label="Navigasi Menu Mobile" className="flex flex-col space-y-1">
            {items.map((item) => {
              const isActive = location.pathname === item.href || (item.href !== "/" && location.pathname.startsWith(item.href));
              const Icon = item.icon;

              return item.isExternal ? (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  <span>{item.label}</span>
                </a>
              ) : (
                <Link
                  key={item.href}
                  to={item.href as any}
                  className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-secondary text-primary font-semibold"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
