import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";

export const Route = createFileRoute("/games")({
  component: function GamesLayout() {
    return (
      <SiteShell>
        <Outlet />
      </SiteShell>
    );
  },
});
