import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { cn } from "@/lib/utils";

/** Sedikit item nav — fungsi filter/genre ada di dalam Cari. */
const nav = [
  { to: "/walkthruism", label: "Beranda", exact: true },
  { to: "/walkthruism/games", label: "Cari" },
  { to: "/walkthruism/guides", label: "Panduan" },
  { to: "/walkthruism/calculator", label: "Kalkulator" },
  { to: "/walkthruism/updates", label: "Pembaruan" },
  { to: "/walkthruism/releases", label: "Rilis" },
  { to: "/walkthruism/taxonomy", label: "Taksonomi" },
  { to: "/walkthruism/engines", label: "Engine" },
  { to: "/walkthruism/publishers", label: "Publisher" },
  { to: "/walkthruism/developers", label: "Developer" },
  { to: "/walkthruism/platforms", label: "Platform" },
] as const;

export const Route = createFileRoute("/walkthruism")({
  component: WalkthruismLayout,
});

function WalkthruismLayout() {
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
      <Outlet />
    </SiteShell>
  );
}
