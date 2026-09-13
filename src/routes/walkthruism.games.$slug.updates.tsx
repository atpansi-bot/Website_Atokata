import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/walkthruism/games/$slug/updates")({
  component: () => <Outlet />,
});
