import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/walkthruism/games/$slug/characters")({
  component: () => <Outlet />,
});
