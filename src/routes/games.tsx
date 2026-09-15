import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { validateFilterSearch } from "@/lib/walkthruism/filter";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/games")({
  validateSearch: (raw: Record<string, unknown>) => validateFilterSearch(raw ?? {}),
  loader: async ({ search }) => {
    const site = await resolveSiteVariantAsync();
    if (site === "walkthruism") {
      throw redirect({ to: "/walkthruism/games", search });
    }
    return { site: "main" as const };
  },
  head: () =>
    pageHead({
      title: "Game",
      description: "Preferensi dan ranking game Atokata.",
      path: "/games",
    }),
  component: function GamesRoot() {
    return (
      <SiteShell>
        <Outlet />
      </SiteShell>
    );
  },
});
