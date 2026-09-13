import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";

export const Route = createFileRoute("/help")({
  component: function HelpLayout() {
    return (
      <SiteShell variant="help">
        <Outlet />
      </SiteShell>
    );
  },
});
