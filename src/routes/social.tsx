import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";

export const Route = createFileRoute("/social")({
  component: function SocialLayout() {
    return (
      <SiteShell>
        <Outlet />
      </SiteShell>
    );
  },
});
