import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";

export const Route = createFileRoute("/projects")({
  component: function ProjectsLayout() {
    return (
      <SiteShell>
        <Outlet />
      </SiteShell>
    );
  },
});
