import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";

export const Route = createFileRoute("/walkthruism")({
  component: WalkthruismLayout,
});

function WalkthruismLayout() {
  return (
    <SiteShell variant="walkthruism">
      <Outlet />
    </SiteShell>
  );
}
