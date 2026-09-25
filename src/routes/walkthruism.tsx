import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { cn } from "@/lib/utils";
import { wtStats } from "@/lib/walkthruism/functions";
import { DataFreshnessBar } from "@/components/walkthruism/data-freshness";

/** Sedikit item nav — fungsi filter/genre ada di dalam Cari. */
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

export const Route = createFileRoute("/walkthruism")({
  loader: async () => {
    const s = await wtStats();
    return { stats: s };
  },
  component: WalkthruismLayout,
});

function WalkthruismLayout() {
  const { stats } = Route.useLoaderData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === "/walkthruism" || pathname === "/walkthruism/";

  return (
    <SiteShell variant="walkthruism">
      <nav aria-label="Walkthruism" className="mb-6 flex flex-wrap gap-2 border-b border-border pb-4">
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

      {!isHome && (
        <div className="mb-6">
          <DataFreshnessBar freshness={stats} />
        </div>
      )}

      <Outlet />

      <div className="mt-12 border-t border-border/70 pt-6">
        <DataFreshnessBar freshness={stats} />
      </div>
    </SiteShell>
  );
}
