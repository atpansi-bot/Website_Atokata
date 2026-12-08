import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";

export const Route = createFileRoute("/logbook")({
  component: function LogbookLayout() {
    return (
      <SiteShell>
        <Outlet />
      </SiteShell>
    );
  },
});
