import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteShell } from "@/components/layout/site-shell";
import { cn } from "@/lib/utils";

/** Nav uses app paths; host-aware history shows short URLs on the subdomain. */
const nav = [
  { to: "/walkthruism", label: "Beranda", exact: true },
  { to: "/walkthruism/games", label: "Cari", exact: false },
  { to: "/walkthruism/guides", label: "Panduan", exact: false },
  { to: "/walkthruism/calculator", label: "Kalkulator", exact: false },
  { to: "/walkthruism/updates", label: "Pembaruan", exact: false },
  { to: "/walkthruism/releases", label: "Rilis", exact: false },
  { to: "/walkthruism/taxonomy", label: "Taksonomi", exact: false },
  { to: "/walkthruism/engines", label: "Engine", exact: false },
  { to: "/walkthruism/publishers", label: "Publisher", exact: false },
  { to: "/walkthruism/developers", label: "Developer", exact: false },
  { to: "/walkthruism/platforms", label: "Platform", exact: false },
] as const;

export function WalkthruismChrome({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <SiteShell variant="walkthruism">
      <nav aria-label="Walkthruism" className="mb-8 flex flex-wrap gap-2 border-b border-border pb-4">
        {nav.map((item) => {
          const active = item.exact
            ? pathname === item.to || pathname === `${item.to}/`
            : pathname === item.to || pathname.startsWith(`${item.to}/`);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground",
                active && "bg-secondary text-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      {children}
    </SiteShell>
  );
}
