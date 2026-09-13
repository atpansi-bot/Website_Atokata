import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/walkthruism/games/$slug/stages")({
  component: () => <Outlet />,
});
